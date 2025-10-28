import { useState } from 'react';
import { api } from '../api';

export default function UploadPage() {
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      setFile(selectedFile);
      setMessage('');
      setError('');
    }
  };

  const handleUpload = async () => {
    if (!file) {
      setError('Please select a file');
      return;
    }

    setLoading(true);
    setError('');
    setMessage('');

    try {
      const text = await file.text();
      const data = JSON.parse(text);

      if (!Array.isArray(data)) {
        throw new Error('JSON file must contain an array of submissions');
      }

      const result = await api.uploadSubmissions(data);
      setMessage(`Successfully uploaded ${result.count} submissions!`);
      setFile(null);

      // Reset file input
      const input = document.getElementById('file-input') as HTMLInputElement;
      if (input) input.value = '';
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to upload file');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page">
      <h2>Upload Submissions</h2>
      <p className="description">
        Upload a JSON file containing submissions to be evaluated by AI judges.
      </p>

      <div className="upload-container">
        <div className="file-input-wrapper">
          <input
            id="file-input"
            type="file"
            accept=".json"
            onChange={handleFileChange}
            disabled={loading}
          />
          <label htmlFor="file-input" className="file-label">
            {file ? file.name : 'Choose JSON file'}
          </label>
        </div>

        <button
          onClick={handleUpload}
          disabled={!file || loading}
          className="btn btn-primary"
        >
          {loading ? 'Uploading...' : 'Upload'}
        </button>
      </div>

      {message && <div className="message success">{message}</div>}
      {error && <div className="message error">{error}</div>}

      <div className="example-section">
        <h3>Example JSON Format</h3>
        <pre className="code-block">
{`[
  {
    "id": "sub_1",
    "queueId": "queue_1",
    "labelingTaskId": "task_1",
    "createdAt": 1690000000000,
    "questions": [
      {
        "rev": 1,
        "data": {
          "id": "q_template_1",
          "questionType": "single_choice_with_reasoning",
          "questionText": "Is the sky blue?"
        }
      }
    ],
    "answers": {
      "q_template_1": {
        "choice": "yes",
        "reasoning": "Observed on a clear day."
      }
    }
  }
]`}
        </pre>
      </div>
    </div>
  );
}
