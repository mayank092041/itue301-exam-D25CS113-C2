
import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

function MyParcels() {

    const [parcels, setParcels] = useState([]);
    const [filter, setFilter] = useState('all');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const { customer, logout } = useAuth();
    const navigate = useNavigate();

    // Fetch customer's parcels
    const fetchParcels = async () => {
        try {
            setLoading(true);
            setError('');

            const response = await api.get('/parcels/my');

            setParcels(response.data.parcels || []);

        } catch (err) {
            setError(
                err.response?.data?.message || 'Unable to load parcels'
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchParcels();
    }, []);

    // Cancel parcel
    const handleCancel = async (id) => {

        const confirmCancel = window.confirm(
            'Are you sure you want to cancel this parcel?'
        );

        if (!confirmCancel) {
            return;
        }

        try {
            await api.patch(`/parcels/${id}/cancel`);

            // Update local state immediately
            setParcels((previousParcels) =>
                previousParcels.map((parcel) =>
                    parcel._id === id
                        ? { ...parcel, status: 'cancelled' }
                        : parcel
                )
            );

            alert('Parcel cancelled successfully');

        } catch (err) {
            alert(
                err.response?.data?.message || 'Unable to cancel parcel'
            );
        }
    };

    // Filter parcels by status
    const filteredParcels = parcels.filter((parcel) => {
        if (filter === 'all') {
            return true;
        }

        return parcel.status === filter;
    });

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    return (
        <div className="dashboard">

            <nav className="navbar">

                <h2>SwiftParcel</h2>

                <div>
                    <Link to="/book">Book Parcel</Link>
                    <span>Welcome, {customer?.name}</span>
                    <button onClick={handleLogout}>Logout</button>
                </div>

            </nav>

            <div className="dashboard-content">

                <div className="page-heading">
                    <h1>My Parcels</h1>
                    <p>View and track all your parcel bookings.</p>
                </div>

                <div className="filter-section">

                    <label>Filter by Status</label>

                    <select
                        value={filter}
                        onChange={(e) => setFilter(e.target.value)}
                    >
                        <option value="all">All Parcels</option>
                        <option value="booked">Booked</option>
                        <option value="in-transit">In Transit</option>
                        <option value="out-for-delivery">Out for Delivery</option>
                        <option value="delivered">Delivered</option>
                        <option value="cancelled">Cancelled</option>
                    </select>

                </div>

                {error && (
                    <div className="error">{error}</div>
                )}

                {loading ? (
                    <p>Loading parcels...</p>
                ) : filteredParcels.length === 0 ? (

                    <div className="empty-message">
                        <h3>No parcels found</h3>
                        <p>You have no parcels matching this status.</p>
                        <Link to="/book">Book a new parcel</Link>
                    </div>

                ) : (

                    <div className="parcel-list">

                        {filteredParcels.map((parcel) => (

                            <div className="parcel-card" key={parcel._id}>

                                <div className="parcel-header">

                                    <div>
                                        <span className="small-label">
                                            Tracking ID
                                        </span>

                                        <h3>{parcel.trackingId}</h3>
                                    </div>

                                    <span className={`status ${parcel.status}`}>
                                        {parcel.status.replaceAll('-', ' ')}
                                    </span>

                                </div>

                                <div className="parcel-details">

                                    <p>
                                        <strong>Origin Hub:</strong>{' '}
                                        {parcel.originHubId?.name || 'N/A'}
                                    </p>

                                    <p>
                                        <strong>Origin City:</strong>{' '}
                                        {parcel.originHubId?.city || 'N/A'}
                                    </p>

                                    <p>
                                        <strong>Destination:</strong>{' '}
                                        {parcel.destinationCity}
                                    </p>

                                    <p>
                                        <strong>Weight:</strong>{' '}
                                        {parcel.weightKg} kg
                                    </p>

                                    <p>
                                        <strong>Service:</strong>{' '}
                                        {parcel.serviceType}
                                    </p>

                                    <p>
                                        <strong>Charge:</strong>{' '}
                                        ₹{parcel.charge}
                                    </p>

                                    <p>
                                        <strong>Booked On:</strong>{' '}
                                        {new Date(parcel.createdAt).toLocaleDateString()}
                                    </p>

                                </div>

                                {parcel.status === 'booked' && (

                                    <button
                                        className="cancel-button"
                                        onClick={() => handleCancel(parcel._id)}
                                    >
                                        Cancel Parcel
                                    </button>

                                )}

                            </div>

                        ))}

                    </div>

                )}

            </div>

        </div>
    );
}

export default MyParcels;
