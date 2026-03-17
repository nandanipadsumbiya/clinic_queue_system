import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { getClinic } from '../services/tableService.jsx'

function Clinic() {
  const navigate = useNavigate()
  const [rows, setRows] = useState([])

  const getClinicdata = async () => {
    const data = await getClinic()
    console.log(data)

    const source = data?.data ?? data?.result ?? data?.clinics ?? data
    const list = Array.isArray(source)
      ? source
      : source && typeof source === 'object'
      ? [source]
      : []

    setRows(Array.isArray(list) ? list : [])
  }

  useEffect(() => {
    getClinicdata()
  }, [])

  return (
    <div className="clinic-page">
      <style>{`
        .clinic-page {
          padding: 20px;
        }
        .clinic-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 25px;
        }
        .clinic-header h3 {
          margin: 0;
          font-weight: 700;
          color: #1a1a1a;
          font-size: 1.5rem;
        }
        .btn-view-user {
          background-color: #3b82f6;
          color: white;
          border: none;
          padding: 10px 20px;
          border-radius: 8px;
          font-weight: 600;
          cursor: pointer;
          transition: background 0.2s;
        }
        .btn-view-user:hover {
          background-color: #2563eb;
        }
        .table-container {
          background: #fff;
          border: 1px solid #e0e0e0;
          border-radius: 12px;
          overflow: hidden;
          box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.05);
        }
        .custom-table {
          width: 100%;
          border-collapse: collapse;
          text-align: left;
          font-size: 0.95rem;
        }
        .custom-table thead {
          background-color: #f8fafc;
          border-bottom: 2px solid #e2e8f0;
        }
        .custom-table th {
          padding: 16px;
          font-weight: 600;
          color: #475569;
          text-transform: uppercase;
          font-size: 0.75rem;
          letter-spacing: 0.05em;
        }
        .custom-table td {
          padding: 16px;
          color: #1e293b;
          border-bottom: 1px solid #f1f5f9;
        }
        .custom-table tr:hover {
          background-color: #f1f5f9;
        }
        .no-data {
          text-align: center;
          padding: 40px;
          color: #64748b;
        }
      `}</style>

      <div className="clinic-header">
        <h3>Clinic Data</h3>
        <button
          className="btn-view-user"
          onClick={() => navigate('/user')}
        >
          View Users
        </button>
      </div>

      <div className="table-container">
        {rows.length === 0 ? (
          <div className="no-data">No data found.</div>
        ) : (
          <table className="custom-table">
            <thead>
              <tr>
                {Object.keys(rows[0]).map((key) => (
                  <th key={key}>{key.replace(/([A-Z])/g, ' $1').trim()}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row, index) => (
                <tr key={row.id || row._id || index}>
                  {Object.keys(rows[0]).map((key) => (
                    <td key={`${index}-${key}`}>
                      {typeof row[key] === 'object' && row[key] !== null
                        ? JSON.stringify(row[key])
                        : String(row[key] ?? '-')}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}

export default Clinic