
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

const statuses = [
    'booked',
    'in-transit',
    'out-for-delivery',
    'delivered',
    'cancelled'
];

function AgentPanel() {

    const [hubs, setHubs] = useState([]);
    const [parcels, setParcels] = useState([]);
    const [selectedStatuses, setSelectedStatuses] = useState({});

    const [hubForm, setHubForm] = useState({
        name: '',
        city: '',
        pincode: '',
        isOperational: true
    });

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [addingHub, setAddingHub] = useState(false);

    const { customer, logout } = useAuth();
    const navigate = useNavigate();

    // Fetch hubs and all parcels
    const fetchData = async () => {
        try {
            setLoading(true);
            setError('');

            const [hubResponse, parcelResponse] = await Promise.all([
                api.get('/hubs'),
                api.get('/parcels')
            ]);

            setHubs(hubResponse.data.hubs || []);
            setParcels(parcelResponse.data.parcels || []);

            const initialStatuses = {};

            (parcelResponse.data.parcels || []).forEach((parcel) => {
                initialStatuses[parcel._id] = parcel.status;
            });

            setSelectedStatuses(initialStatuses);

        } catch (err) {
            setError(
                err.response?.data?.message || 'Unable to load agent data'
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    // Add new hub
    const handleAddHub = async (e) => {
        e.preventDefault();

        try {
            setAddingHub(true);
            setError('');

            await api.post('/hubs', hubForm);

            alert('Hub added successfully');

            setHubForm({
                name: '',
                city: '',
                pincode: '',
                isOperational: true
            });

            await fetchData();

        } catch (err) {
            setError(
                err.response?.data?.message || 'Unable to add hub'
            );
        } finally {
            setAddingHub(false);
        }
    };

    // Toggle hub operational status
    const handleHubToggle = async (id) => {
        try {
            const response = await api.patch(`/hubs/${id}`);

            const updatedHub = response.data.hub;

            setHubs((previousHubs) =>
                previousHubs.map((hub) =>
                    hub._id === id ? updatedHub : hub
                )
            );

        } catch (err) {
            alert(
                err.response?.data?.message || 'Unable to update hub'
            );
        }
    };

    // Update parcel delivery status
    const handleStatusUpdate = async (id) => {
        try {
            const status = selectedStatuses[id];

            const response = await api.patch(`/parcels/${id}/status`, {
                status
            });

            setParcels((previousParcels) =>
                previousParcels.map((parcel) =>
                    parcel._id === id
                        ? {
                            ...parcel,
                            status: response.data.parcel.status
                        }
                        : parcel
                )
            );

            alert('Parcel status updated successfully');

        } catch (err) {
            alert(
                err.response?.data?.message || 'Unable to update parcel status'
            );
        }
    };

    // Logout
    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    if (loading) {
        return (
            <div className="loading-message">
                Loading Agent Panel...
            </div>
        );
    }

    return (
        <div className="dashboard">

            <nav className="navbar">

                <h2>SwiftParcel Agent</h2>

                <div>
                    <span>Welcome, {customer?.name}</span>
                    <button onClick={handleLogout}>Logout</button>
                </div>

            </nav>

            <div className="agent-content">

                <div className="page-heading">
                    <h1>Agent Dashboard</h1>
                    <p>Manage courier hubs and parcel deliveries.</p>
                </div>

                {error && (
                    <div className="error">{error}</div>
                )}

                {/* ADD HUB FORM */}
                <section className="agent-section">

                    <h2>Add New Hub</h2>

                    <form
                        className="hub-form"
                        onSubmit={handleAddHub}
                    >

                        <input
                            type="text"
                            placeholder="Hub Name"
                            value={hubForm.name}
                            onChange={(e) =>
                                setHubForm({
                                    ...hubForm,
                                    name: e.target.value
                                })
                            }
                            required
                        />

                        <input
                            type="text"
                            placeholder="City"
                            value={hubForm.city}
                            onChange={(e) =>
                                setHubForm({
                                    ...hubForm,
                                    city: e.target.value
                                })
                            }
                            required
                        />

                        <input
                            type="text"
                            placeholder="6-digit Pincode"
                            value={hubForm.pincode}
                            onChange={(e) =>
                                setHubForm({
                                    ...hubForm,
                                    pincode: e.target.value
                                })
                            }
                            pattern="[0-9]{6}"
                            maxLength={6}
                            required
                        />

                        <label>
                            <input
                                type="checkbox"
                                checked={hubForm.isOperational}
                                onChange={(e) =>
                                    setHubForm({
                                        ...hubForm,
                                        isOperational: e.target.checked
                                    })
                                }
                            />
                            Operational
                        </label>

                        <button type="submit" disabled={addingHub}>
                            {addingHub ? 'Adding...' : 'Add Hub'}
                        </button>

                    </form>

                </section>

                {/* HUB MANAGEMENT */}
                <section className="agent-section">

                    <h2>Courier Hubs ({hubs.length})</h2>

                    {hubs.length === 0 ? (
                        <p>No hubs available.</p>
                    ) : (

                        <div className="hub-grid">

                            {hubs.map((hub) => (

                                <div className="hub-card" key={hub._id}>

                                    <h3>{hub.name}</h3>

                                    <p>City: {hub.city}</p>
                                    <p>Pincode: {hub.pincode}</p>

                                    <span className={
                                        hub.isOperational
                                            ? 'hub-active'
                                            : 'hub-inactive'
                                    }>
                                        {hub.isOperational
                                            ? 'Operational'
                                            : 'Not Operational'}
                                    </span>

                                    <button
                                        onClick={() => handleHubToggle(hub._id)}
                                    >
                                        {hub.isOperational
                                            ? 'Deactivate Hub'
                                            : 'Activate Hub'}
                                    </button>

                                </div>

                            ))}

                        </div>

                    )}

                </section>

                {/* PARCEL MANAGEMENT */}
                <section className="agent-section">

                    <h2>All Parcels ({parcels.length})</h2>

                    {parcels.length === 0 ? (
                        <p>No parcels have been booked yet.</p>
                    ) : (

                        <div className="agent-parcel-list">

                            {parcels.map((parcel) => (

                                <div
                                    className="agent-parcel-card"
                                    key={parcel._id}
                                >

                                    <h3>{parcel.trackingId}</h3>

                                    <div className="parcel-details">

                                        <p>
                                            <strong>Customer:</strong>{' '}
                                            {parcel.customerId?.name || 'N/A'}
                                        </p>

                                        <p>
                                            <strong>Email:</strong>{' '}
                                            {parcel.customerId?.email || 'N/A'}
                                        </p>

                                        <p>
                                            <strong>Origin:</strong>{' '}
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
                                            <strong>Charge:</strong>{' '}
                                            ₹{parcel.charge}
                                        </p>

                                    </div>

                                    <label>
                                        Update Delivery Status
                                    </label>

                                    <select
                                        value={
                                            selectedStatuses[parcel._id] ||
                                            parcel.status
                                        }
                                        onChange={(e) =>
                                            setSelectedStatuses((previous) => ({
                                                ...previous,
                                                [parcel._id]: e.target.value
                                            }))
                                        }
                                    >

                                        {statuses.map((status) => (
                                            <option
                                                key={status}
                                                value={status}
                                            >
                                                {status.replaceAll('-', ' ')}
                                            </option>
                                        ))}

                                    </select>

                                    <button
                                        onClick={() =>
                                            handleStatusUpdate(parcel._id)
                                        }
                                        disabled={
                                            selectedStatuses[parcel._id] ===
                                            parcel.status
                                        }
                                    >
                                        Update Status
                                    </button>

                                </div>

                            ))}

                        </div>

                    )}

                </section>

            </div>

        </div>
    );
}

export default AgentPanel;
