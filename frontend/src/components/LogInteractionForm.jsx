import React from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { updateFormField, saveInteraction, resetForm } from '../store/interactionSlice';
import { Calendar, Clock, Search, Users } from 'lucide-react';

export default function LogInteractionForm() {
  const dispatch = useDispatch();
  const form = useSelector(state => state.interactions.currentForm);
  const status = useSelector(state => state.interactions.status);

  const handleChange = (e) => {
    const { name, value } = e.target;
    dispatch(updateFormField({ field: name, value }));
  };

  const handleDateChange = (e) => {
      const date = e.target.value;
      const time = form.date_time.split('T')[1] || "12:00:00";
      dispatch(updateFormField({ field: 'date_time', value: `${date}T${time}` }));
  }

  const handleTimeChange = (e) => {
      const time = e.target.value;
      const date = form.date_time.split('T')[0] || new Date().toISOString().split('T')[0];
      dispatch(updateFormField({ field: 'date_time', value: `${date}T${time}` }));
  }

  const handleSubmit = (e) => {
    e.preventDefault();
    dispatch(saveInteraction(form)).then(() => {
      dispatch(resetForm());
    });
  };

  return (
    <div className="form-container glass-panel">
      <div className="form-header">
        <h2>Log HCP Interaction</h2>
        <p className="subtitle">Interaction Details</p>
      </div>
      
      <form onSubmit={handleSubmit} className="interaction-form">
        <div className="form-row">
          <div className="form-group flex-2">
            <label>HCP Name</label>
            <div className="input-with-icon">
              <Search size={16} className="input-icon" />
              <input 
                type="text" 
                name="hcp_name_unlinked"
                placeholder="Search or select HCP..." 
                value={form.hcp_name_unlinked} 
                onChange={handleChange}
                required
              />
            </div>
          </div>
          <div className="form-group flex-1">
            <label>Interaction Type</label>
            <select name="interaction_type" value={form.interaction_type} onChange={handleChange} className="modern-select">
              <option value="Meeting">Meeting</option>
              <option value="Email">Email</option>
              <option value="Phone Call">Phone Call</option>
            </select>
          </div>
        </div>

        <div className="form-row">
          <div className="form-group flex-1">
            <label>Date</label>
            <div className="input-with-icon">
              <Calendar size={16} className="input-icon" />
              <input type="date" value={form.date_time.split('T')[0]} onChange={handleDateChange} />
            </div>
          </div>
          <div className="form-group flex-1">
            <label>Time</label>
            <div className="input-with-icon">
              <Clock size={16} className="input-icon" />
              <input type="time" value={form.date_time.split('T')[1]?.substring(0, 5) || "12:00"} onChange={handleTimeChange} />
            </div>
          </div>
        </div>

        <div className="form-group">
          <label>Attendees</label>
          <div className="input-with-icon">
            <Users size={16} className="input-icon" />
            <input type="text" name="attendees" placeholder="Enter names or search..." value={form.attendees} onChange={handleChange} />
          </div>
        </div>

        <div className="form-group">
          <label>Topics Discussed</label>
          <textarea 
            name="topics_discussed" 
            placeholder="Enter key discussion points..." 
            value={form.topics_discussed} 
            onChange={handleChange}
            rows="3"
          ></textarea>
          <button type="button" className="voice-btn">
            <span className="icon">🎤</span> Summarize from Voice Note (Requires Consent)
          </button>
        </div>

        <div className="materials-section">
          <label>Materials Shared / Samples Distributed</label>
          <div className="materials-box">
             <div className="materials-row">
                <span>Materials Shared</span>
                <button type="button" className="action-btn-light"><Search size={14}/> Search/Add</button>
             </div>
             <p className="empty-text">No materials added.</p>
          </div>
          <div className="materials-box">
             <div className="materials-row">
                <span>Samples Distributed</span>
                <button type="button" className="action-btn-light">📦 Add Sample</button>
             </div>
             <p className="empty-text">No samples added.</p>
          </div>
        </div>

        <div className="form-group">
          <label>Observed/Inferred HCP Sentiment</label>
          <div className="sentiment-options">
            <label className={`sentiment-radio ${form.sentiment === 'Positive' ? 'active' : ''}`}>
              <input type="radio" name="sentiment" value="Positive" checked={form.sentiment === 'Positive'} onChange={handleChange} />
              <span className="emoji">😊</span> Positive
            </label>
            <label className={`sentiment-radio ${form.sentiment === 'Neutral' ? 'active' : ''}`}>
              <input type="radio" name="sentiment" value="Neutral" checked={form.sentiment === 'Neutral'} onChange={handleChange} />
              <span className="emoji">😐</span> Neutral
            </label>
            <label className={`sentiment-radio ${form.sentiment === 'Negative' ? 'active' : ''}`}>
              <input type="radio" name="sentiment" value="Negative" checked={form.sentiment === 'Negative'} onChange={handleChange} />
              <span className="emoji">😞</span> Negative
            </label>
          </div>
        </div>

        <div className="form-group">
          <label>Outcomes</label>
          <textarea name="outcomes" placeholder="Key outcomes or agreements..." value={form.outcomes} onChange={handleChange} rows="2"></textarea>
        </div>

        <div className="form-group">
          <label>Follow-up Actions</label>
          <textarea name="follow_up_actions" placeholder="Enter next steps or tasks..." value={form.follow_up_actions} onChange={handleChange} rows="2"></textarea>
        </div>

        <div className="submit-section">
          <button type="submit" className="primary-btn" disabled={status === 'loading'}>
            {status === 'loading' ? 'Saving...' : 'Log Interaction'}
          </button>
        </div>
      </form>
    </div>
  );
}
