
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

function BookParcel() {

    const [hubs, setHubs] = useState([]);
    const [originHubId, setOriginHubId] = useState('');
    const [destinationCity, setDestinationCity] = useState('');
    const [weightKg, setWeightKg] = useState('');
    const [serviceType, setServiceType] = useState('standard');

    const [loadingHubs, setLoadingHubs] = useState(true);
    const [booking, setBooking] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState(null);

    const { customer, logout } = useAuth();
    const navigate = useNavigate();

    // Fetch hubs from backend
    useEffect(() => {
        const fetchHubs = async () => {
            try {
                const response = await api.get('/hubs');

                setHubs(response.data.hubs || []);

            } catch (err) {
                setError(
                    err.response?.data?.message || 'Unable to load hubs'
                );
            } finally {
                setLoadingHubs(false);
            }
        };

        fetchHubs();
    }, []);

    // Calculate parcel charge
    const calculateCharge = () => {

        if (!weightKg || Number(weightKg) < 0.1) {
            return 0;
        }

        let charge = 50 + (20 * Number(weightKg));

        if (serviceType === 'express') {
            charge = charge * 1.5;
        }

        return Math.round(charge);
    };

    // Book parcel
    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            setBooking(true);
            setError('');
            setSuccess(null);

            const response = await api.post('/parcels', {
                originHubId,
                destinationCity,
                weightKg: Number(weightKg),
                serviceType
            });

            setSuccess(response.data.parcel);

            setOriginHubId('');
            setDestinationCity('');
            setWeightKg('');
            setServiceType('standard');

        } catch (err) {
            setError(
                err.response?.data?.message || 'Parcel booking failed'
            );
        } finally {
            setBooking(false);
        }
    };

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    return (
        <div className="dashboard">

            <nav className="navbar">
                <h2>SwiftParcel</h2>

                <div>
                    <span>Welcome, {customer?.name}</span>

                    <button onClick={() => navigate('/parcels')}>
                        My Parcels
                    </button>

                    <button onClick={handleLogout}>
                        Logout
                    </button>
                </div>
            </nav>

            <div className="dashboard-content">

                <div className="page-heading">
                    <h1>Book a Parcel</h1>
                    <p>Send your parcel anywhere with SwiftParcel.</p>
                </div>

                <div className="booking-card">

                    <h2>Parcel Details</h2>

                    {error && (
                        <div className="error">{error}</div>
                    )}

                    {success && (
                        <div className="success">
                            <h3>Parcel booked successfully!</h3>
                            <p>
                                Tracking ID: <strong>{success.trackingId}</strong>
                            </p>
                            <p>
                                Delivery Charge: ₹{success.charge}
                            </p>
                        </div>
                    )}

                    {loadingHubs ? (
                        <p>Loading hubs...</p>
                    ) : (
                        <form onSubmit={handleSubmit}>

                            <label>Origin Hub</label>

                            <select
                                value={originHubId}
                                onChange={(e) => setOriginHubId(e.target.value)}
                                required
                            >
                                <option value="">Select origin hub</option>

                                {hubs.map((hub) => (
                                    <option
                                        key={hub._id}
                                        value={hub._id}
                                        disabled={!hub.isOperational}
                                    >
                                        {hub.name} - {hub.city}
                                        {!hub.isOperational ? ' (Not Operational)' : ''}
                                    </option>
                                ))}
                            </select>

                            <label>Destination City</label>

                            <input
                                type="text"
                                placeholder="Enter destination city"
                                value={destinationCity}
                                onChange={(e) => setDestinationCity(e.target.value)}
                                required
                            />

                            <label>Parcel Weight (kg)</label>

                            <input
                                type="number"
                                min="0.1"
                                max="30"
                                step="0.1"
                                placeholder="Enter weight"
                                value={weightKg}
                                onChange={(e) => setWeightKg(e.target.value)}
                                required
                            />

                            <label>Service Type</label>

                            <select
                                value={serviceType}
                                onChange={(e) => setServiceType(e.target.value)}
                            >
                                <option value="standard">Standard</option>
                                <option value="express">Express</option>
                            </select>

                            <div className="charge-box">
                                <span>Estimated Delivery Charge</span>
                                <h2>₹{calculateCharge()}</h2>
                            </div>

                            <button type="submit" disabled={booking}>
                                {booking ? 'Booking...' : 'Book Parcel'}
                            </button>

                        </form>
                    )}

                </div>

            </div>

        </div>
    );
}

export default BookParcel;
