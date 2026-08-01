import axios from 'axios';

const RUTAS_PUBLICAS = [
    '#/menu',
    '#/carrito',
    '#/checkout',
    '#/confirmacion',
];

function estaEnRutaPublica() {
    const hashBase = window.location.hash.split('?')[0];
    return RUTAS_PUBLICAS.includes(hashBase);
}

const api = axios.create({
    baseURL:
        import.meta.env.VITE_API_URL ||
        'http://localhost:3000/api',

    timeout: 10000,

    headers: {
        'Content-Type': 'application/json',
    },
});

// Adjunta JWT únicamente en solicitudes privadas
api.interceptors.request.use(
    (config) => {
        const token = sessionStorage.getItem('token');
        const esSolicitudPublica = config.public === true;

        if (token && !esSolicitudPublica) {
            config.headers.Authorization = `Bearer ${token}`;
        }

        return config;
    },
    (error) => Promise.reject(error)
);

api.interceptors.response.use(
    (response) => response.data,

    (error) => {
        const esSolicitudPublica = error.config?.public === true;
        const status = error.response?.status;

        // No redirigir al login cuando falla una solicitud pública
        if (
            status === 401 &&
            !esSolicitudPublica &&
            !estaEnRutaPublica()
        ) {
            sessionStorage.removeItem('token');
            window.location.hash = '#login';
        }

        console.error(
            'Error en la petición API:',
            {
                url: error.config?.url,
                status,
                respuesta: error.response?.data,
                mensaje: error.message,
            }
        );

        return Promise.reject(error);
    }
);

export default api;