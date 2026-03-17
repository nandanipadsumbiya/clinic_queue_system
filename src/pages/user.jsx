import React from 'react'
import { getUsers } from '../services/tableService'
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'

export default function User() {
  const [rows, setRows] = useState([])
  const navigate = useNavigate()

  const getUserdata = async () => {
    const data = await getUsers()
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
    getUserdata()
  }, [])

  return (
    <div className="user-page">
      <style>{`
        .user-page {
          padding: 20px;
        }
        .user-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 24px;
        }
        .user-header h3 {
          margin: 0;
          font-weight: 700;
          color: #1a1a1a;
          font-size: 1.4rem;
        }
        .btn-add-user {
          background-color: #3b82f6;
          color: white;
          border: none;
          padding: 10px 18px;
          border-radius: 8px;
          font-weight: 600;
          cursor: pointer;
          font-size: 0.9rem;
          transition: background 0.2s;
        }
        .btn-add-user:hover {
          background-color: #2563eb;
        }
        .table-card {
          background: #fff;
          border: 1px solid #e2e8f0;
          border-radius: 12px;
          overflow: hidden;
          box-shadow: 0 2px 4px rgba(0, 0, 0, 0.04);
        }
        .user-table {
          width: 100%;
          border-collapse: collapse;
          text-align: left;
        }
        .user-table thead {
          background-color: #f8fafc;
          border-bottom: 2px solid #edf2f7;
        }
        .user-table th {
          padding: 14px 16px;
          font-weight: 600;
          color: #4a5568;
          text-transform: uppercase;
          font-size: 0.75rem;
          letter-spacing: 0.05em;
        }
        .user-table td {
          padding: 14px 16px;
          color: #2d3748;
          border-bottom: 1px solid #f1f5f9;
          font-size: 0.9rem;
        }
        .user-table tr:last-child td {
          border-bottom: none;
        }
        .user-table tr:hover {
          background-color: #f8fafc;
        }
        .empty-state {
          text-align: center;
          padding: 40px;
          color: #718096;
          font-style: italic;
        }
      `}</style>

      <div className="user-header">
        <h3>User Data</h3>
        <button
          type="button"
          className="btn-add-user"
          onClick={() => navigate('/user/addUser')}
        >
          + Add New User
        </button>
      </div>

      <div className="table-card">
        {rows.length === 0 ? (
          <div className="empty-state">No user data found.</div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table className="user-table">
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
          </div>
        )}
      </div>
    </div>
  )
}