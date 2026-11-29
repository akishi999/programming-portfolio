// IIFE
(() => {

    //create map in leaflet and tie it to the div called 'theMap'
    let map = L.map('theMap').setView([44.650627, -63.597140], 14);

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        }).addTo(map);
    const busLayer = L.geoJSON().addTo(map);

    const getRouteIdPosition = (data) => {

            return data.entity.filter(entity => {

                const routeId = Number(entity.vehicle.trip.routeId);

                return routeId >= 1 && routeId <= 10;

            });

    };

            const convertToGeoJSON = (filteredEntities) => {
                return{

                    type: "FeatureCollection",

                    features: filteredEntities.map(entity => ({

                        type: "Feature",

                        geometry: {
                            
                            type: "Point",

                            coordinates: [
                                entity.vehicle.position.longitude, 
                                entity.vehicle.position.latitude
                            ]
                        },

                        properties: {
                            routeId: entity.vehicle.trip.routeId,
                            vehicleId: entity.id
                        }
            }))

        };
        
    };

    const updateBuses = () => {

        fetch('https://halifax-transit-data.onrender.com/vehicles')

            .then(response => response.json())

            .then(json => {

                const filteredEntities = getRouteIdPosition(json);

                const geojsonData = convertToGeoJSON(filteredEntities);

                busLayer.clearLayers();

                busLayer.addData(geojsonData);

                setTimeout(updateBuses, 15000);

            });

    };
    updateBuses();

})();