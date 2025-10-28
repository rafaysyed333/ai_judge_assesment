import { useState, useEffect } from 'react';
import { api } from '../api';
import type { Judge } from '../types';

const ANTHROPIC_MODELS = [
  'claude-3-5-sonnet-20241022',
  'claude-3-5-haiku-20241022',
  'claude-3-opus-20240229',
  'claude-3-sonnet-20240229',
  'claude-3-haiku-20240307',
];

const OPENAI_MODELS = [
  'gpt-4o',
  'gpt-4o-mini',
  'gpt-4-turbo',
  'gpt-4',
  'gpt-3.5-turbo',
];

export default function JudgesPage() {
  const [judges, setJudges] = useState<Judge[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingJudge, setEditingJudge] = useState<Judge | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    systemPrompt: '',
    modelName: '',
    provider: 'anthropic' as 'anthropic' | 'openai',
  });
  const [isCustomModel, setIsCustomModel] = useState(false);
  const [customModelName, setCustomModelName] = useState('');

  useEffect(() => {
    loadJudges();
  }, []);

  const loadJudges = async () => {
    setLoading(true);
    try {
      const data = await api.getJudges();
      setJudges(data);
    } catch (error) {
      console.error('Failed to load judges:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const finalModelName = isCustomModel ? customModelName : formData.modelName;

    try {
      if (editingJudge) {
        await api.updateJudge(editingJudge.id, {
          ...formData,
          modelName: finalModelName,
          active: editingJudge.active,
        });
      } else {
        await api.createJudge({ ...formData, modelName: finalModelName });
      }

      setShowForm(false);
      setEditingJudge(null);
      setFormData({ name: '', systemPrompt: '', modelName: '', provider: 'anthropic' });
      setIsCustomModel(false);
      setCustomModelName('');
      loadJudges();
    } catch (error) {
      console.error('Failed to save judge:', error);
    }
  };

  const handleEdit = (judge: Judge) => {
    setEditingJudge(judge);
    const modelList = judge.provider === 'anthropic' ? ANTHROPIC_MODELS : OPENAI_MODELS;
    const isCustom = !modelList.includes(judge.model_name);

    setFormData({
      name: judge.name,
      systemPrompt: judge.system_prompt,
      modelName: isCustom ? '' : judge.model_name,
      provider: judge.provider,
    });
    setIsCustomModel(isCustom);
    setCustomModelName(isCustom ? judge.model_name : '');
    setShowForm(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this judge?')) return;

    try {
      await api.deleteJudge(id);
      loadJudges();
    } catch (error) {
      console.error('Failed to delete judge:', error);
    }
  };

  const handleToggleActive = async (judge: Judge) => {
    try {
      await api.updateJudge(judge.id, {
        ...judge,
        system_prompt: judge.system_prompt,
        model_name: judge.model_name,
        active: judge.active ? 0 : 1,
      });
      loadJudges();
    } catch (error) {
      console.error('Failed to toggle judge:', error);
    }
  };

  const handleProviderChange = (provider: 'anthropic' | 'openai') => {
    setFormData({ ...formData, provider, modelName: '' });
    setIsCustomModel(false);
    setCustomModelName('');
  };

  const handleModelChange = (modelName: string) => {
    if (modelName === 'custom') {
      setIsCustomModel(true);
      setFormData({ ...formData, modelName: '' });
    } else {
      setIsCustomModel(false);
      setCustomModelName('');
      setFormData({ ...formData, modelName });
    }
  };

  const cancelForm = () => {
    setShowForm(false);
    setEditingJudge(null);
    setFormData({ name: '', systemPrompt: '', modelName: '', provider: 'anthropic' });
    setIsCustomModel(false);
    setCustomModelName('');
  };

  if (loading) {
    return <div className="page">Loading...</div>;
  }

  return (
    <div className="page">
      <div className="page-header">
        <h2>AI Judges</h2>
        <button
          onClick={() => setShowForm(true)}
          className="btn btn-primary"
          disabled={showForm}
        >
          + Create Judge
        </button>
      </div>

      {showForm && (
        <div className="form-card">
          <h3>{editingJudge ? 'Edit Judge' : 'Create New Judge'}</h3>
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Name</label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                required
              />
            </div>

            <div className="form-group">
              <label>Provider</label>
              <select
                value={formData.provider}
                onChange={(e) => handleProviderChange(e.target.value as 'anthropic' | 'openai')}
              >
                <option value="anthropic">Anthropic</option>
                <option value="openai">OpenAI</option>
              </select>
            </div>

            <div className="form-group">
              <label>Model Name</label>
              <select
                value={isCustomModel ? 'custom' : formData.modelName}
                onChange={(e) => handleModelChange(e.target.value)}
                required={!isCustomModel}
              >
                <option value="">Select a model</option>
                {(formData.provider === 'anthropic' ? ANTHROPIC_MODELS : OPENAI_MODELS).map(
                  (model) => (
                    <option key={model} value={model}>
                      {model}
                    </option>
                  )
                )}
                <option value="custom">Custom / Other</option>
              </select>
            </div>

            {isCustomModel && (
              <div className="form-group">
                <label>Custom Model Name</label>
                <input
                  type="text"
                  value={customModelName}
                  onChange={(e) => setCustomModelName(e.target.value)}
                  placeholder="Enter custom model name"
                  required
                />
              </div>
            )}

            <div className="form-group">
              <label>System Prompt / Rubric</label>
              <textarea
                value={formData.systemPrompt}
                onChange={(e) => setFormData({ ...formData, systemPrompt: e.target.value })}
                rows={8}
                placeholder="Define the evaluation criteria and instructions for the judge..."
                required
              />
            </div>

            <div className="form-actions">
              <button type="submit" className="btn btn-primary">
                {editingJudge ? 'Update' : 'Create'}
              </button>
              <button type="button" onClick={cancelForm} className="btn btn-secondary">
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="judges-list">
        {judges.length === 0 ? (
          <div className="empty-state">
            No judges yet. Create your first judge to start evaluating submissions.
          </div>
        ) : (
          judges.map((judge) => (
            <div key={judge.id} className={`judge-card ${!judge.active ? 'inactive' : ''}`}>
              <div className="judge-header">
                <div>
                  <h3>{judge.name}</h3>
                  <div className="judge-meta">
                    <span className="badge">{judge.provider}</span>
                    <span className="badge">{judge.model_name}</span>
                    <span className={`badge ${judge.active ? 'active' : 'inactive'}`}>
                      {judge.active ? 'Active' : 'Inactive'}
                    </span>
                  </div>
                </div>
                <div className="judge-actions">
                  <button
                    onClick={() => handleToggleActive(judge)}
                    className="btn btn-small"
                  >
                    {judge.active ? 'Deactivate' : 'Activate'}
                  </button>
                  <button
                    onClick={() => handleEdit(judge)}
                    className="btn btn-small btn-secondary"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => handleDelete(judge.id)}
                    className="btn btn-small btn-danger"
                  >
                    Delete
                  </button>
                </div>
              </div>
              <div className="judge-prompt">
                <strong>Rubric:</strong>
                <pre>{judge.system_prompt}</pre>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
