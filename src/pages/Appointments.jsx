import React, { useEffect, useMemo, useState } from 'react'
import { bookApp, getByID, getMyAppointments } from '../services/PatientService.jsx'

function Appointments() {
  const [myAppointments, setMyAppointments] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const [bookForm, setBookForm] = useState({
    appointmentDate: '',
    timeSlot: ''
  })
  const [bookResult, setBookResult] = useState(null)
  const [appointmentId, setAppointmentId] = useState('')
  const [appointmentById, setAppointmentById] = useState(null)
  const [byIdMessage, setByIdMessage] = useState('')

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

  const normalizeToArray = (data) => {
    const source = data?.data ?? data?.result ?? data?.appointments ?? data
    if (Array.isArray(source)) return source
    if (source && typeof source === 'object') return [source]
    return []
  }

  const loadMyAppointments = async () => {
    setLoading(true)
    setError('')
    try {
      const res = await getMyAppointments()
      setMyAppointments(normalizeToArray(res))
    } catch (err) {
      setError(err?.response?.data?.message || err?.message || 'Failed to fetch appointments')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadMyAppointments()
  }, [])

  const tableColumns = useMemo(() => {
    if (!myAppointments.length) return []
    return Object.keys(myAppointments[0])
  }, [myAppointments])

  const handleBook = async (e) => {
    e.preventDefault()
    setError('')

    const payload = {
      appointmentDate: bookForm.appointmentDate,
      timeSlot: bookForm.timeSlot
    }

    if (!payload.appointmentDate || !payload.timeSlot) {
      setError('Date and Time Slot are required.')
      return
    }

    try {
      const res = await bookApp(payload)
      setBookResult(res)
      setBookForm({ appointmentDate: '', timeSlot: '' })
      await loadMyAppointments()
    } catch (err) {
      setError(formatApiError(err, 'Failed to book appointment'))
    }
  }

  const handleGetById = async () => {
    if (!appointmentId.trim()) return
    setError('')
    setByIdMessage('')
    try {
      const res = await getByID(appointmentId.trim())
      const source = res?.data ?? res?.result ?? res
      if (!source || (typeof source === 'object' && Object.keys(source).length === 0)) {
        setAppointmentById(null)
        setByIdMessage('Data not available')
        return
      }
      setAppointmentById(res)
    } catch (err) {
      setAppointmentById(null)
      if (err?.response?.status === 404) {
        setByIdMessage('Data not available')
      } else {
        setError(formatApiError(err, 'Failed to fetch appointment by ID'))
      }
    }
  }

  return (
    <div className="appointment-container">
      <style>{`
        .appointment-container { padding: 25px; background-color: #f9fafb; min-height: 100vh; }
        .page-title { font-weight: 700; color: #111827; margin-bottom: 20px; }
        
        .alert-box { padding: 12px 16px; border-radius: 8px; margin-bottom: 20px; font-size: 0.9rem; border: 1px solid #fee2e2; background-color: #fef2f2; color: #b91c1c; }
        
        .card-custom { background: white; border: 1px solid #e5e7eb; border-radius: 12px; box-shadow: 0 1px 3px rgba(0,0,0,0.1); margin-bottom: 24px; padding: 24px; }
        .card-custom h5 { margin-bottom: 20px; font-weight: 600; color: #374151; }

        .form-label-custom { display: block; margin-bottom: 6px; font-size: 0.85rem; font-weight: 600; color: #4b5563; }
        .input-custom { width: 100%; padding: 10px 14px; border: 1px solid #d1d5db; border-radius: 8px; font-size: 0.95rem; transition: border 0.2s; }
        .input-custom:focus { outline: none; border-color: #3b82f6; ring: 2px solid #bfdbfe; }

        .btn-main { background-color: #3b82f6; color: white; border: none; padding: 10px 20px; border-radius: 8px; font-weight: 600; cursor: pointer; transition: background 0.2s; }
        .btn-main:hover { background-color: #2563eb; }
        
        .btn-secondary-custom { background-color: white; border: 1px solid #3b82f6; color: #3b82f6; padding: 10px 20px; border-radius: 8px; font-weight: 600; cursor: pointer; }
        .btn-secondary-custom:hover { background-color: #eff6ff; }

        .refresh-link { background: none; border: none; color: #6b7280; font-size: 0.85rem; cursor: pointer; text-decoration: underline; }

        .table-wrapper { background: white; border: 1px solid #e5e7eb; border-radius: 12px; overflow: hidden; }
        .table-ui { width: 100%; border-collapse: collapse; text-align: left; }
        .table-ui thead { background-color: #f9fafb; border-bottom: 1px solid #e5e7eb; }
        .table-ui th { padding: 12px 16px; font-size: 0.75rem; text-transform: uppercase; color: #6b7280; font-weight: 600; }
        .table-ui td { padding: 16px; border-bottom: 1px solid #f3f4f6; color: #1f2937; font-size: 0.9rem; }
        .table-ui tr:hover { background-color: #f3f4f6; }

        .json-preview { background: #1f2937; color: #10b981; padding: 15px; border-radius: 8px; font-size: 0.85rem; margin-top: 15px; overflow-x: auto; }
      `}</style>

      <h2 className="page-title">Appointments</h2>

      {error && <div className="alert-box">{error}</div>}

      <div className="card-custom">
        <h5>Book New Appointment</h5>
        <form onSubmit={handleBook}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '20px' }}>
            <div>
              <label className="form-label-custom">Appointment Date</label>
              <input
                type="date"
                className="input-custom"
                value={bookForm.appointmentDate}
                onChange={(e) =>
                  setBookForm((prev) => ({ ...prev, appointmentDate: e.target.value }))
                }
                required
              />
            </div>
            <div>
              <label className="form-label-custom">Time Slot</label>
              <input
                type="text"
                className="input-custom"
                placeholder="e.g., 10:00-10:15"
                value={bookForm.timeSlot}
                onChange={(e) =>
                  setBookForm((prev) => ({ ...prev, timeSlot: e.target.value }))
                }
                required
              />
            </div>
          </div>
          <button type="submit" className="btn-main">Confirm Booking</button>
        </form>

        {bookResult && (
          <div className="json-preview">
            <strong>Booking Confirmed:</strong>
            <pre style={{ margin: 0 }}>{JSON.stringify(bookResult, null, 2)}</pre>
          </div>
        )}
      </div>

      <div className="card-custom">
        <h5>Search Appointment Details</h5>
        <div style={{ display: 'flex', gap: '12px' }}>
          <input
            className="input-custom"
            placeholder="Enter Appointment ID"
            value={appointmentId}
            onChange={(e) => setAppointmentId(e.target.value)}
          />
          <button type="button" className="btn-secondary-custom" onClick={handleGetById}>
            Fetch Data
          </button>
        </div>

        {appointmentById && (
          <div className="json-preview">
            <pre style={{ margin: 0 }}>{JSON.stringify(appointmentById, null, 2)}</pre>
          </div>
        )}
        {byIdMessage && <p style={{ color: '#ef4444', marginTop: '15px', fontSize: '0.9rem' }}>{byIdMessage}</p>}
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px' }}>
        <h5 style={{ margin: 0, color: '#374151' }}>My Appointments</h5>
        <button className="refresh-link" onClick={loadMyAppointments}>
          Refresh List
        </button>
      </div>

      <div className="table-wrapper">
        {loading ? (
          <div style={{ padding: '40px', textAlign: 'center', color: '#6b7280' }}>Updating records...</div>
        ) : myAppointments.length === 0 ? (
          <div style={{ padding: '40px', textAlign: 'center', color: '#6b7280' }}>No appointment history found.</div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table className="table-ui">
              <thead>
                <tr>
                  {tableColumns.map((col) => (
                    <th key={col}>{col.replace(/([A-Z])/g, ' $1').trim()}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {myAppointments.map((row, index) => (
                  <tr key={row.id || row._id || index}>
                    {tableColumns.map((col) => (
                      <td key={`${index}-${col}`}>
                        {typeof row[col] === 'object' && row[col] !== null
                          ? JSON.stringify(row[col])
                          : String(row[col] ?? '-')}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}

export default Appointments