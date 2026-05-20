// 1. Configurar as coordenadas (Longitude, Latitude)
const pontoA = [-46.6333, -23.5505]; // São Paulo
const pontoB = [-47.0608, -22.9064]; // Campinas

// O OpenLayers usa a projeção EPSG:3857 por padrão, então precisamos converter as coordenadas
const pontoA_mapa = ol.proj.fromLonLat(pontoA);
const pontoB_mapa = ol.proj.fromLonLat(pontoB);

// 2. Inicializar o Mapa
const map = new ol.Map({
    target: 'map',
    layers: [
        new ol.layer.Tile({
            source: new ol.source.OSM() // Camada base do OpenStreetMap
        })
    ],
    view: new ol.View({
        center: ol.proj.fromLonLat([-46.8, -23.2]), // Centro entre as duas cidades
        zoom: 9
    })
});

// 3. Criar uma camada vetorial para desenhar a rota e os marcadores
const vetorSource = new ol.source.Vector();
const vetorLayer = new ol.layer.Vector({
    source: vetorSource,
    style: new ol.style.Style({
        stroke: new ol.style.Stroke({
            color: '#007bff', // Cor da linha da rota (Azul)
            width: 5
        })
    })
});
map.addLayer(vetorLayer);

// 4. Buscar a rota na API pública do OSRM
const urlOSRM = `https://router.project-osrm.org/route/v1/driving/${pontoA.join(',')};${pontoB.join(',')}?overview=full&geometries=geojson`;

fetch(urlOSRM)
    .then(response => response.json())
    .then(data => {
        if (data.routes && data.routes.length > 0) {
            // Pegar a geometria da rota (GeoJSON)
            const rotaGeometria = data.routes[0].geometry;

            // Converter a geometria do formato GeoJSON para o formato do OpenLayers
            const format = new ol.format.GeoJSON();
            const featureRota = format.readFeature(rotaGeometria, {
                dataProjection: 'EPSG:4326',
                featureProjection: 'EPSG:3857'
            });

            // Adicionar a rota ao mapa
            vetorSource.addFeature(featureRota);
            
            // Ajustar o zoom do mapa para caber a rota inteira na tela
            map.getView().fit(vetorSource.getExtent(), { padding: [50, 50, 50, 50], duration: 1000 });
        } else {
            alert('Não foi possível encontrar uma rota para esses pontos.');
        }
    })
    .catch(error => {
        console.error('Erro ao buscar rota:', error);
        alert('Erro na requisição da rota.');
    });