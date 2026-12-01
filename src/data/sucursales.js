export const sucursales = [
    {
        id: 'centro',
        nombre: 'Sucursal Santiago Centro',
        direccion: 'Av. Libertador Bernardo O\'Higgins 1302, Santiago',
        telefono: '+56 2 2345 6701',
        horarios: [
            { dias: 'Lunes a viernes', horas: '09:00 - 20:00' },
            { dias: 'Sábado', horas: '10:00 - 18:00' },
            { dias: 'Domingo y festivos', horas: 'Cerrado' },
        ],
    },
    {
        id: 'providencia',
        nombre: 'Sucursal Providencia',
        direccion: 'Av. Providencia 2124, Providencia',
        telefono: '+56 2 2345 6702',
        horarios: [
            { dias: 'Lunes a viernes', horas: '09:00 - 21:00' },
            { dias: 'Sábado', horas: '10:00 - 20:00' },
            { dias: 'Domingo y festivos', horas: '11:00 - 17:00' },
        ],
    },
    {
        id: 'maipu',
        nombre: 'Sucursal Maipú',
        direccion: 'Av. Pajaritos 2580, Maipú',
        telefono: '+56 2 2345 6703',
        horarios: [
            { dias: 'Lunes a viernes', horas: '09:30 - 20:00' },
            { dias: 'Sábado', horas: '10:00 - 18:00' },
            { dias: 'Domingo y festivos', horas: 'Cerrado' },
        ],
    },
];

// URL de mapa embebible (no requiere API key)
export const urlMapa = (direccion) =>
    `https://maps.google.com/maps?q=${encodeURIComponent(direccion + ', Chile')}&z=15&output=embed`;
