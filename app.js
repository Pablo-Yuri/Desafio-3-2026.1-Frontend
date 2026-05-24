
const API_UF_URL = 'https://servicodados.ibge.gov.br/api/v1/localidades/estados?orderBy=nome';
const getCitiesUrl = (ufId) => `https://servicodados.ibge.gov.br/api/v1/localidades/estados/${ufId}/municipios`;


const ufListElement = document.getElementById('uf-list');
const ufSummaryElement = document.getElementById('uf-summary');
const accordionElement = document.getElementById('uf-accordion');
const kpiIdElement = document.getElementById('kpi-id');
const kpiCountElement = document.getElementById('kpi-count');
const cityGridElement = document.getElementById('city-grid');
const cityFilterElement = document.getElementById('city-filter');


let currentCities = [];
let currentUFSigla = '';


async function initApp() {
    try {
        const response = await fetch(API_UF_URL);
        const states = await response.json();
        populateUFList(states);
    } catch (error) {
        console.error('Erro ao buscar estados:', error);
    }
}

function populateUFList(states) {
    states.forEach(state => {
        const li = document.createElement('li');
        li.textContent = `${state.nome} (${state.sigla})`;
        li.addEventListener('click', () => handleUFSelection(state));
        ufListElement.appendChild(li);
    });
}

async function handleUFSelection(state) {
    // Atualiza a UI
    ufSummaryElement.textContent = state.sigla;
    kpiIdElement.textContent = state.id;
    accordionElement.removeAttribute('open'); 
    currentUFSigla = state.sigla;

    cityFilterElement.disabled = false;
    cityFilterElement.value = '';
    cityGridElement.innerHTML = '<p>Carregando municípios...</p>';

    try {
        const response = await fetch(getCitiesUrl(state.id));
        currentCities = await response.json();
        
        kpiCountElement.textContent = currentCities.length;
        
        renderCities(currentCities);
    } catch (error) {
        console.error('Erro ao buscar municípios:', error);
        cityGridElement.innerHTML = '<p>Erro ao carregar dados.</p>';
    }
}

function renderCities(citiesToRender) {
    cityGridElement.innerHTML = ''; // Limpa o grid

    if (citiesToRender.length === 0) {
        cityGridElement.innerHTML = '<p>Nenhum município encontrado.</p>';
        return;
    }

    citiesToRender.forEach(city => {
        const div = document.createElement('div');
        div.className = 'city-item';
        div.textContent = city.nome;
        
        div.addEventListener('click', () => {
            const query = encodeURIComponent(`${city.nome}, ${currentUFSigla}, Brasil`);
            window.open(`https://www.google.com/maps/search/?api=1&query=${query}`, '_blank');
        });

        cityGridElement.appendChild(div);
    });
}

cityFilterElement.addEventListener('input', (event) => {
    const searchTerm = event.target.value.toLowerCase();
    const filteredCities = currentCities.filter(city => 
        city.nome.toLowerCase().includes(searchTerm)
    );
    renderCities(filteredCities);
});


initApp();