import { apiFetch } from './api';

export function crearPago(datos) {
    return apiFetch('/pagos', {
        method: 'POST',
        body: datos,
    });
}

export function listarPagos(filtros = {}) {
    const query = new URLSearchParams();

    for (const [clave, valor] of Object.entries(filtros)) {
        if (valor !== undefined && valor !== null && valor !== '') {
            query.set(clave, valor);
        }
    }

    const texto = query.toString();

    return apiFetch(`/pagos${texto ? `?${texto}` : ''}`);
}

export function obtenerPago(id) {
    return apiFetch(`/pagos/${id}`);
}

export function actualizarPago(id, datos) {
    return apiFetch(`/pagos/${id}`, {
        method: 'PUT',
        body: datos,
    });
}