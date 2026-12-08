
import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import ParcelCard from '../components/ParcelCard';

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

            // Update parcel status in local state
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

    // Logout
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

                    <span>
                        Welcome, {customer?.name}
                    </span>

                    <button onClick={handleLogout}>
                        Logout
                    </button>
                </div>

            </nav>

            <div className="dashboard-content">

                <div className="page-heading">
                    <h1>My Parcels</h1>

                    <p>
                        View and track all your parcel bookings.
                    </p>
                </div>

                {/* Status Filter */}
                <div className="filter-section">

                    <label>Filter by Status</label>

                    <select
                        value={filter}
                        onChange={(e) => setFilter(e.target.value)}
                    >
                        <option value="all">All Parcels</option>
                        <option value="booked">Booked</option>
                        <option value="in-transit">In Transit</option>
                        <option value="out-for-delivery">
                            Out for Delivery
                        </option>
                        <option value="delivered">Delivered</option>
                        <option value="cancelled">Cancelled</option>
                    </select>

                </div>

                {/* Error Message */}
                {error && (
                    <div className="error">
                        {error}
                    </div>
                )}

                {/* Loading */}
                {loading ? (

                    <p>Loading parcels...</p>

                ) : filteredParcels.length === 0 ? (

                    <div className="empty-message">

                        <h3>No parcels found</h3>

                        <p>
                            You have no parcels matching this status.
                        </p>

                        <Link to="/book">
                            Book a new parcel
                        </Link>

                    </div>

                ) : (

                    /* Display ParcelCard Components */
                    <div className="parcel-list">

                        {filteredParcels.map((parcel) => (

                            <ParcelCard
                                key={parcel._id}
                                parcel={parcel}
                                onCancel={handleCancel}
                            />

                        ))}

                    </div>

                )}

            </div>

        </div>
    );
}

export default MyParcels;
