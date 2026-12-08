
function ParcelCard({ parcel, onCancel }) {
    return (
        <div className="parcel-card">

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
                    onClick={() => onCancel(parcel._id)}
                >
                    Cancel Parcel
                </button>
            )}

        </div>
    );
}

export default ParcelCard;
