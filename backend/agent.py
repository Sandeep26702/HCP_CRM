import os
from typing import TypedDict, Annotated, List, Dict, Any, Optional
from langchain_core.messages import BaseMessage, HumanMessage, AIMessage, SystemMessage
from langchain_groq import ChatGroq
from langgraph.graph import StateGraph, END
from langgraph.graph.message import add_messages
from langgraph.prebuilt import ToolNode
from langchain_core.tools import tool
from sqlalchemy.orm import Session
from datetime import datetime
import models
from dotenv import load_dotenv

load_dotenv()

# Define the state
class AgentState(TypedDict):
    messages: Annotated[list, add_messages]

# Global DB session for tools (In production, use ContextVar or inject properly)
# For this assignment, we will set this variable per request before invoking the graph
current_db_session: Session = None

@tool
def log_interaction(
    hcp_name_unlinked: str,
    topics_discussed: str,
    interaction_type: str = "Meeting",
    sentiment: str = "Neutral",
    outcomes: str = "",
    follow_up_actions: str = ""
) -> str:
    """Logs a new interaction with an HCP. Use this to save a new interaction record."""
    if not current_db_session:
        return "Error: DB session not available."
    
    new_interaction = models.Interaction(
        hcp_name_unlinked=hcp_name_unlinked,
        interaction_type=interaction_type,
        topics_discussed=topics_discussed,
        sentiment=sentiment,
        outcomes=outcomes,
        follow_up_actions=follow_up_actions,
        date_time=datetime.now()
    )
    current_db_session.add(new_interaction)
    current_db_session.commit()
    return f"Successfully logged interaction for {hcp_name_unlinked} (ID: {new_interaction.id})."

@tool
def edit_interaction(
    interaction_id: int,
    topics_discussed: Optional[str] = None,
    sentiment: Optional[str] = None,
    outcomes: Optional[str] = None,
    follow_up_actions: Optional[str] = None
) -> str:
    """Edits an existing interaction by its ID. Provide only the fields you want to update."""
    if not current_db_session:
        return "Error: DB session not available."
    
    interaction = current_db_session.query(models.Interaction).filter(models.Interaction.id == interaction_id).first()
    if not interaction:
        return f"Interaction with ID {interaction_id} not found."
        
    if topics_discussed is not None: interaction.topics_discussed = topics_discussed
    if sentiment is not None: interaction.sentiment = sentiment
    if outcomes is not None: interaction.outcomes = outcomes
    if follow_up_actions is not None: interaction.follow_up_actions = follow_up_actions
    
    current_db_session.commit()
    return f"Successfully updated interaction {interaction_id}."

@tool
def search_hcps(name_query: str) -> str:
    """Searches for Healthcare Professionals (HCPs) by name to find their ID."""
    if not current_db_session:
        return "Error: DB session not available."
        
    hcps = current_db_session.query(models.HCP).filter(models.HCP.name.ilike(f"%{name_query}%")).all()
    if not hcps:
        return "No HCPs found matching that name."
        
    results = [f"ID: {hcp.id}, Name: {hcp.name}, Specialty: {hcp.specialty}" for hcp in hcps]
    return "Found HCPs:\n" + "\n".join(results)

@tool
def get_interaction_history(hcp_id: int, limit: int = 5) -> str:
    """Retrieves the recent interaction history for a specific HCP ID."""
    if not current_db_session:
        return "Error: DB session not available."
        
    interactions = current_db_session.query(models.Interaction).filter(models.Interaction.hcp_id == hcp_id).order_by(models.Interaction.date_time.desc()).limit(limit).all()
    if not interactions:
        return "No previous interactions found for this HCP."
        
    results = []
    for inc in interactions:
        results.append(f"Date: {inc.date_time}, Type: {inc.interaction_type}, Topics: {inc.topics_discussed}, Outcomes: {inc.outcomes}")
    return "Interaction History:\n" + "\n".join(results)

@tool
def suggest_follow_ups(context: str) -> str:
    """Generates AI-suggested follow-up actions based on the interaction context."""
    # Updated to the new model
    llm_suggester = ChatGroq(model="llama-3.3-70b-versatile", temperature=0.7)
    prompt = f"Based on this interaction with an HCP: '{context}', suggest 2-3 concise follow-up actions. Format as a bulleted list."
    response = llm_suggester.invoke(prompt)
    return response.content

# Create graph
tools = [log_interaction, edit_interaction, search_hcps, get_interaction_history, suggest_follow_ups]
# Updated to the new model
llm = ChatGroq(model="llama-3.3-70b-versatile", temperature=0)
llm_with_tools = llm.bind_tools(tools)

def chatbot(state: AgentState):
    return {"messages": [llm_with_tools.invoke(state["messages"])]}

graph_builder = StateGraph(AgentState)
graph_builder.add_node("chatbot", chatbot)
graph_builder.add_node("tools", ToolNode(tools=tools))
graph_builder.add_edge("tools", "chatbot")
graph_builder.set_entry_point("chatbot")

# Conditional edge to route to tools or end
def should_continue(state: AgentState):
    messages = state["messages"]
    last_message = messages[-1]
    if last_message.tool_calls:
        return "tools"
    return END

graph_builder.add_conditional_edges("chatbot", should_continue)
graph = graph_builder.compile()

def process_chat_message(messages_dto: List[Any], db: Session) -> str:
    global current_db_session
    current_db_session = db
    
    # Convert DTOs to LangChain messages
    langchain_messages = [
        SystemMessage(content="You are an AI-first CRM assistant for a life science expert. Your job is to help log, edit, and query interactions with Healthcare Professionals (HCPs). Use the provided tools to execute actions. Always confirm to the user what you have done.")
    ]
    for msg in messages_dto:
        if msg.role == "user":
            langchain_messages.append(HumanMessage(content=msg.content))
        elif msg.role == "assistant":
            langchain_messages.append(AIMessage(content=msg.content))
            
    # Invoke LangGraph
    final_state = graph.invoke({"messages": langchain_messages})
    current_db_session = None # cleanup
    
    return final_state["messages"][-1].content