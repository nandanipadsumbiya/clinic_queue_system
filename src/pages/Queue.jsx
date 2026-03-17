import React, { useEffect, useState } from 'react'
import { getQueue, updateQueue } from '../services/RecepService.jsx'

export default function Queue() {
  const [rows, setRows] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [queueId, setQueueId] = useState('')
  const [queueStatus, setQueueStatus] = useState('in-progress')

  const normalizeToArray = (data) => {
    const source = data?.data ?? data?.result ?? data?.queue ?? data
    if (Array.isArray(source)) return source
    if (source && typeof source === 'object') return [source]
    return []
  }

  const loadQueue = async () => {
    setLoading(true)
    setError('')
    try {
      const res = await getQueue()
      setRows(normalizeToArray(res))
    } catch (err) {
      setError(err?.response?.data?.message || err?.message || 'Failed to fetch queue')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadQueue()
  }, [])

  const handleStatusChange = async (id, status) => {
    if (!id) return
    setError('')
    setMessage('')
    try {
      const res = await updateQueue(id, { status })
      setMessage(res?.message || 'Queue updated successfully.')
      await loadQueue()
    } catch (err) {
      setError(err?.response?.data?.message || err?.message || 'Failed to update queue')
    }
  }

  const getAllowedNextStatuses = (currentStatus) => {
    const status = String(currentStatus || '').toLowerCase()
    if (status === 'waiting') return ['in-progress', 'skipped']
    if (status === 'in-progress') return ['done']
    return []
  }

  const handleManualUpdate = async () => {
    if (!queueId.trim()) {
      setError('Queue ID is required.')
      return
    }
    await handleStatusChange(queueId.trim(), queueStatus)
  }

  // UI Helper for Status Badges
  const getStatusBadgeClass = (status) => {
    const s = String(status).toLowerCase()
    if (s === 'waiting') return 'badge-waiting'
    if (s === 'in-progress') return 'badge-progress'
    if (s === 'done') return 'badge-done'
    if (s === 'skipped') return 'badge-skipped'
    return 'badge-default'
  }

  return (
    <div className="queue-page">
      <style>{`
        .queue-page { padding: 24px; background-color: #f8fafc; min-height: 100vh; }
        .page-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 24px; }
        .page-header h3 { font-weight: 700; color: #1e293b; margin: 0; }

        .btn-refresh { background: #fff; border: 1px solid #e2e8f0; padding: 8px 16px; border-radius: 8px; color: #64748b; font-weight: 600; cursor: pointer; transition: 0.2s; }
        .btn-refresh:hover { background: #f1f5f9; color: #1e293b; }

        .alert { padding: 12px 16px; border-radius: 8px; margin-bottom: 20px; font-size: 0.9rem; border: 1px solid transparent; }
        .alert-danger { background: #fef2f2; color: #b91c1c; border-color: #fee2e2; }
        .alert-success { background: #f0fdf4; color: #15803d; border-color: #dcfce7; }

        .form-card { background: #fff; border: 1px solid #e2e8f0; border-radius: 12px; padding: 24px; margin-bottom: 24px; box-shadow: 0 1px 2px rgba(0,0,0,0.05); }
        .form-card h6 { margin-top: 0; margin-bottom: 16px; font-weight: 600; color: #475569; text-transform: uppercase; font-size: 0.75rem; letter-spacing: 0.05em; }

        .input-group-custom { display: grid; grid-template-columns: 1fr 1fr auto; gap: 12px; }
        .form-control-custom { padding: 10px 14px; border: 1px solid #d1d5db; border-radius: 8px; font-size: 0.95rem; outline: none; transition: 0.2s; width: 100%; }
        .form-control-custom:focus { border-color: #3b82f6; box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1); }

        .btn-update { background: #3b82f6; color: white; border: none; padding: 10px 24px; border-radius: 8px; font-weight: 600; cursor: pointer; }
        .btn-update:hover { background: #2563eb; }

        .table-container { background: #fff; border: 1px solid #e2e8f0; border-radius: 12px; overflow: hidden; box-shadow: 0 1px 2px rgba(0,0,0,0.05); }
        .custom-table { width: 100%; border-collapse: collapse; text-align: left; }
        .custom-table th { background: #f8fafc; padding: 14px 16px; font-size: 0.75rem; font-weight: 600; color: #64748b; text-transform: uppercase; border-bottom: 1px solid #e2e8f0; }
        .custom-table td { padding: 16px; font-size: 0.9rem; color: #334155; border-bottom: 1px solid #f1f5f9; }
        .custom-table tr:hover { background: #f8fafc; }

        .badge { padding: 4px 8px; border-radius: 6px; font-size: 0.75rem; font-weight: 600; display: inline-block; }
        .badge-waiting { background: #fef3c7; color: #92400e; }
        .badge-progress { background: #dbeafe; color: #1e40af; }
        .badge-done { background: #dcfce7; color: #166534; }
        .badge-skipped { background: #f3f4f6; color: #374151; }

        .status-select { padding: 6px 10px; border-radius: 6px; border: 1px solid #d1d5db; font-size: 0.85rem; outline: none; background: #fff; }
      `}</style>

      <div className="page-header">
        <h3>Patient Queue</h3>
        <button className="btn-refresh" onClick={loadQueue}>Refresh List</button>
      </div>

      {error && <div className="alert alert-danger">{error}</div>}
      {message && <div className="alert alert-success">{message}</div>}

      <div className="form-card">
        <h6>Manual Status Update</h6>
        <div className="input-group-custom">
          <input
            type="number"
            className="form-control-custom"
            placeholder="Queue ID (e.g. 101)"
            value={queueId}
            onChange={(e) => setQueueId(e.target.value)}
          />
          <select
            className="form-control-custom"
            value={queueStatus}
            onChange={(e) => setQueueStatus(e.target.value)}
          >
            <option value="in-progress">In-Progress</option>
            <option value="done">Done</option>
            <option value="skipped">Skipped</option>
          </select>
          <button type="button" className="btn-update" onClick={handleManualUpdate}>
            Update Status
          </button>
        </div>
        <p style={{ fontSize: '0.8rem', color: '#94a3b8', marginTop: '12px', marginBottom: 0 }}>
          <strong>Transitions:</strong> Waiting → In-Progress/Skipped | In-Progress → Done
        </p>
      </div>

      <div className="table-container">
        {loading ? (
          <div style={{ padding: '40px', textAlign: 'center', color: '#64748b' }}>Loading queue data...</div>
        ) : rows.length === 0 ? (
          <div style={{ padding: '40px', textAlign: 'center', color: '#64748b' }}>No data found in queue.</div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table className="custom-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Token</th>
                  <th>Status</th>
                  <th>Patient Name</th>
                  <th>Phone</th>
                  <th>Date</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row, index) => {
                  const rowId = row.id || row._id
                  const options = getAllowedNextStatuses(row.status)
                  return (
                    <tr key={rowId || index}>
                      <td style={{ fontWeight: '600' }}>#{row?.id ?? '-'}</td>
                      <td>
                        <span style={{ color: '#3b82f6', fontWeight: '700' }}>
                          {row?.tokenNumber ?? '-'}
                        </span>
                      </td>
                      <td>
                        <span className={`badge ${getStatusBadgeClass(row.status)}`}>
                          {row?.status}
                        </span>
                      </td>
                      <td>{row?.appointment?.patient?.name ?? '-'}</td>
                      <td>{row?.appointment?.patient?.phone ?? '-'}</td>
                      <td style={{ fontSize: '0.8rem', color: '#64748b' }}>{row?.queueDate ?? '-'}</td>
                      <td>
                        {options.length > 0 ? (
                          <select
                            className="status-select"
                            defaultValue=""
                            onChange={(e) => handleStatusChange(rowId, e.target.value)}
                            disabled={!rowId}
                          >
                            <option value="" disabled>Change Status</option>
                            {options.map((status) => (
                              <option key={status} value={status}>{status}</option>
                            ))}
                          </select>
                        ) : (
                          <span style={{ fontSize: '0.8rem', color: '#cbd5e1' }}>Completed</span>
                        )}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}