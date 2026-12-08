const parcelEmitter = require('./parcelEmitter');

parcelEmitter.on('parcel-booked', async (parcel) => {

    try {
        console.log(`Notification started for ${parcel.trackingId}`);

        await new Promise(resolve => {
            setTimeout(resolve, 2000);
        });

        console.log(`Notification completed for ${parcel.trackingId}`);

    } catch (error) {
        console.error('Notification failed:', error.message);
    }

});

console.log('Parcel event listener registered');