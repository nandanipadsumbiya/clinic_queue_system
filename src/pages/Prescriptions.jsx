import React, { useEffect, useMemo, useState } from 'react'
import { getMyPrescriptions, postprescriptionByID } from '../services/doctorService.jsx'
import { useAuth } from '../context/AuthProvider.jsx'

export default function Prescriptions() {
  const { isDoctor } = useAuth()
  const [rows, setRows] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [actionMessage, setActionMessage] = useState('')
  const [appointmentId, setAppointmentId] = useState('')
  const [prescriptionText, setPrescriptionText] = useState(
    JSON.stringify(
      {
        medicines: [
          {
            name: 'Paracetamol',
            dosage: '500mg',
            duration: '5 days'
          }
        ],
        notes: 'After food'
      },
      null,
      2
    )
  )

  const normalizeToArray = (data) => {
    const source = data?.data ?? data?.result ?? data?.prescriptions ?? data
    if (Array.isArray(source)) return source
    if (source && typeof source === 'object') return [source]
    return []
  }

  const loadPrescriptions = async () => {
    setLoading(true)
    setError('')
    try {
      const res = await getMyPrescriptions()
      setRows(normalizeToArray(res))
    } catch (err) {
      setError(err?.response?.data?.message || err?.message || 'Failed to fetch prescriptions')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (!isDoctor) {
      loadPrescriptions()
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

  const getPrescriptionErrorMessage = (err) => {
    const status = err?.response?.status
    const raw = formatApiError(err, 'Failed to post prescription')
    const text = String(raw).toLowerCase()

    if (
      status === 409 ||
      text.includes('already') ||
      text.includes('exists') ||
      text.includes('duplicate') ||
      text.includes('one prescription')
    ) {
      return 'Prescription already added for this appointment.'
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

  const handlePostPrescription = async (id) => {
    if (!id) return
    setError('')
    setActionMessage('')
    try {
      const payload = JSON.parse(prescriptionText)
      if (!Array.isArray(payload?.medicines) || payload.medicines.length === 0) {
        setError('medicines must be a non-empty array.')
        return
      }
      const res = await postprescriptionByID(id, payload)
      setActionMessage(res?.message || 'Prescription posted successfully.')
      if (!isDoctor) {
        await loadPrescriptions()
      }
      setAppointmentId('')
    } catch (err) {
      if (err instanceof SyntaxError) {
        setError('Invalid prescription JSON format.')
        return
      }
      setError(getPrescriptionErrorMessage(err))
    }
  }

  return (
    <div className="prescriptions-page">
      <style>{`
        .prescriptions-page { padding: 20px; }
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
        .form-textarea { min-height: 220px; font-family: 'Courier New', Courier, monospace; font-size: 0.85rem; }

        .btn-primary { background: #3b82f6; color: white; border: none; padding: 10px 20px; border-radius: 8px; font-weight: 600; cursor: pointer; transition: 0.2s; }
        .btn-primary:hover:not(:disabled) { background: #2563eb; }
        .btn-primary:disabled { opacity: 0.5; cursor: not-allowed; }

        .table-card { background: #fff; border: 1px solid #e2e8f0; border-radius: 12px; overflow: hidden; box-shadow: 0 1px 3px rgba(0,0,0,0.05); }
        .custom-table { width: 100%; border-collapse: collapse; text-align: left; }
        .custom-table thead { background: #f8fafc; border-bottom: 2px solid #f1f5f9; }
        .custom-table th { padding: 14px 16px; font-size: 0.75rem; text-transform: uppercase; color: #64748b; font-weight: 600; letter-spacing: 0.05em; }
        .custom-table td { padding: 14px 16px; font-size: 0.9rem; color: #334155; border-bottom: 1px solid #f1f5f9; }
        .custom-table tr:hover { background: #f8fafc; }
      `}</style>

      <div className="page-header">
        <h3>Prescriptions</h3>
        <button className="refresh-btn" onClick={loadPrescriptions} disabled={isDoctor}>
          Refresh List
        </button>
      </div>

      {error && <div className="alert alert-danger">{error}</div>}
      {actionMessage && <div className="alert alert-success">{actionMessage}</div>}

      {isDoctor && (
        <div className="form-card">
          <h5>Add Prescription By Appointment ID</h5>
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
            <label className="form-label">Prescription Details (JSON)</label>
            <textarea
              className="form-input form-textarea"
              value={prescriptionText}
              onChange={(e) => setPrescriptionText(e.target.value)}
            />
          </div>
          <button
            type="button"
            className="btn-primary"
            onClick={() => handlePostPrescription(appointmentId.trim())}
            disabled={!appointmentId.trim()}
          >
            Add Prescription
          </button>
        </div>
      )}

      {!isDoctor && (
        <div className="table-card">
          {loading ? (
            <div style={{ padding: '40px', textAlign: 'center', color: '#64748b' }}>Loading prescriptions...</div>
          ) : rows.length === 0 ? (
            <div style={{ padding: '40px', textAlign: 'center', color: '#64748b' }}>No prescriptions found.</div>
          ) : (
            <div style={{ overflowX: 'auto' }}>
              <table className="custom-table">
                <thead>
                  <tr>
                    {columns.map((col) => (
                      <th key={col}>{col.replace(/([A-Z])/g, ' $1').trim()}</th>
                    ))}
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