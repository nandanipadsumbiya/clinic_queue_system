import React, { useEffect, useMemo, useState } from 'react'
import { getReports, postReportByID } from '../services/doctorService.jsx'
import { useAuth } from '../context/AuthProvider.jsx'

function Reports() {
  const { isDoctor } = useAuth()
  const [rows, setRows] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [actionMessage, setActionMessage] = useState('')
  const [appointmentId, setAppointmentId] = useState('')
  const [reportText, setReportText] = useState(
    JSON.stringify(
      {
        summary: 'Patient is stable',
        notes: 'Continue prescribed medicines'
      },
      null,
      2
    )
  )

  const normalizeToArray = (data) => {
    const source = data?.data ?? data?.result ?? data?.reports ?? data
    if (Array.isArray(source)) return source
    if (source && typeof source === 'object') return [source]
    return []
  }

  const loadReports = async () => {
    setLoading(true)
    setError('')
    try {
      const res = await getReports()
      setRows(normalizeToArray(res))
    } catch (err) {
      setError(err?.response?.data?.message || err?.message || 'Failed to fetch reports')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (!isDoctor) {
      loadReports()
    }
  }, [isDoctor])

  const columns = useMemo(() => {
    if (!rows.length) return []
    return Object.keys(rows[0])
  }, [rows])

  const formatApiError = (err, fallback) => {
    const data = err?.response?.data
    if (typeof data === 'string') return data
    if (Array.isArray(data?.message)) return data.message.join(', ')
    if (typeof data?.message === 'string') return data.message
    if (typeof data?.error === 'string') return data.error
    if (Array.isArray(data?.errors)) {
      return data.errors
        .map((item) => item?.message || item?.msg || JSON.stringify(item))
        .join(', ')
    }
    return err?.message || fallback
  }

  const getReportErrorMessage = (err) => {
    const status = err?.response?.status
    const raw = formatApiError(err, 'Failed to post report')
    const text = String(raw).toLowerCase()

    if (
      status === 409 ||
      text.includes('already') ||
      text.includes('exists') ||
      text.includes('duplicate') ||
      text.includes('one report')
    ) {
      return 'Report already added for this appointment.'
    }

    if (
      status === 404 ||
      text.includes('invalid appointment') ||
      text.includes('appointment not found') ||
      text.includes('not found')
    ) {
      return 'Invalid appointment ID.'
    }

    return raw
  }

  const handlePostReport = async (id) => {
    if (!id) return
    setError('')
    setActionMessage('')
    try {
      const payload = JSON.parse(reportText)
      const res = await postReportByID(id, payload)
      setActionMessage(res?.message || 'Report posted successfully.')
      if (!isDoctor) {
        await loadReports()
      }
      setAppointmentId('')
    } catch (err) {
      if (err instanceof SyntaxError) {
        setError('Invalid report JSON format.')
        return
      }
      setError(getReportErrorMessage(err))
    }
  }

  return (
    <div className="reports-page">
      <style>{`
        .reports-page { padding: 20px; }
        .page-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 24px; }
        .page-header h3 { margin: 0; font-weight: 700; color: #1a1a1a; }
        
        .refresh-btn { background: #f1f5f9; border: 1px solid #e2e8f0; padding: 8px 16px; border-radius: 8px; cursor: pointer; color: #475569; font-weight: 600; font-size: 0.85rem; }
        .refresh-btn:hover:not(:disabled) { background: #e2e8f0; }

        .alert { padding: 12px 16px; border-radius: 8px; margin-bottom: 20px; font-size: 0.9rem; border: 1px solid transparent; }
        .alert-danger { background: #fef2f2; color: #b91c1c; border-color: #fee2e2; }
        .alert-success { background: #f0fdf4; color: #15803d; border-color: #dcfce7; }

        .form-card { background: #fff; border: 1px solid #e2e8f0; border-radius: 12px; padding: 24px; margin-bottom: 30px; box-shadow: 0 1px 3px rgba(0,0,0,0.05); }
        .form-card h5 { margin-top: 0; margin-bottom: 16px; color: #334155; }
        
        .form-group { margin-bottom: 16px; }
        .form-label { display: block; margin-bottom: 6px; font-size: 0.85rem; font-weight: 600; color: #475569; }
        .form-input { width: 100%; padding: 10px 14px; border: 1px solid #d1d5db; border-radius: 8px; font-size: 0.95rem; outline: none; }
        .form-input:focus { border-color: #3b82f6; box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1); }
        .form-textarea { min-height: 180px; font-family: 'Courier New', Courier, monospace; font-size: 0.85rem; }

        .btn-primary { background: #3b82f6; color: white; border: none; padding: 10px 20px; border-radius: 8px; font-weight: 600; cursor: pointer; }
        .btn-primary:hover:not(:disabled) { background: #2563eb; }
        .btn-primary:disabled { opacity: 0.5; cursor: not-allowed; }

        .table-card { background: #fff; border: 1px solid #e2e8f0; border-radius: 12px; overflow: hidden; box-shadow: 0 1px 3px rgba(0,0,0,0.05); }
        .custom-table { width: 100%; border-collapse: collapse; text-align: left; }
        .custom-table thead { background: #f8fafc; border-bottom: 2px solid #f1f5f9; }
        .custom-table th { padding: 14px 16px; font-size: 0.75rem; text-transform: uppercase; color: #64748b; font-weight: 600; letter-spacing: 0.05em; }
        .custom-table td { padding: 14px 16px; font-size: 0.9rem; color: #334155; border-bottom: 1px solid #f1f5f9; }
        .custom-table tr:hover { background: #f8fafc; }
        
        .btn-sm-post { background: #3b82f6; color: white; border: none; padding: 6px 12px; border-radius: 6px; font-size: 0.8rem; font-weight: 600; cursor: pointer; }
        .btn-sm-post:hover:not(:disabled) { background: #2563eb; }
      `}</style>

      <div className="page-header">
        <h3>Reports</h3>
        <button className="refresh-btn" onClick={loadReports} disabled={isDoctor}>
          Refresh List
        </button>
      </div>

      {error && <div className="alert alert-danger">{error}</div>}
      {actionMessage && <div className="alert alert-success">{actionMessage}</div>}

      {isDoctor && (
        <div className="form-card">
          <h5>Add Report By Appointment ID</h5>
          <div className="form-group">
            <label className="form-label">Appointment ID</label>
            <input
              type="text"
              className="form-input"
              placeholder="Enter appointment ID"
              value={appointmentId}
              onChange={(e) => setAppointmentId(e.target.value)}
            />
          </div>
          <div className="form-group">
            <label className="form-label">Report Details (JSON)</label>
            <textarea
              className="form-input form-textarea"
              value={reportText}
              onChange={(e) => setReportText(e.target.value)}
            />
          </div>
          <button
            type="button"
            className="btn-primary"
            onClick={() => handlePostReport(appointmentId.trim())}
            disabled={!appointmentId.trim()}
          >
            Add Report
          </button>
        </div>
      )}

      {!isDoctor && (
        <div className="table-card">
          {loading ? (
            <div style={{ padding: '40px', textAlign: 'center', color: '#64748b' }}>Loading reports...</div>
          ) : rows.length === 0 ? (
            <div style={{ padding: '40px', textAlign: 'center', color: '#64748b' }}>No reports found.</div>
          ) : (
            <div style={{ overflowX: 'auto' }}>
              <table className="custom-table">
                <thead>
                  <tr>
                    {columns.map((col) => (
                      <th key={col}>{col.replace(/([A-Z])/g, ' $1').trim()}</th>
                    ))}
                    {isDoctor && <th>Action</th>}
                  </tr>
                </thead>
                <tbody>
                  {rows.map((row, index) => {
                    const rowId = row.id || row._id
                    return (
                      <tr key={rowId || index}>
                        {columns.map((col) => (
                          <td key={`${index}-${col}`}>
                            {typeof row[col] === 'object' && row[col] !== null
                              ? JSON.stringify(row[col])
                              : String(row[col] ?? '-')}
                          </td>
                        ))}
                        {isDoctor && (
                          <td>
                            <button
                              type="button"
                              className="btn-sm-post"
                              disabled={!rowId}
                              onClick={() => handlePostReport(rowId)}
                            >
                              Post Report
                            </button>
                          </td>
                        )}
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

export default Reports