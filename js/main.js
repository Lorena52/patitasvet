/**
 * PatitasVet - Lógica principal de interacción (Flujo del Customer Journey Map)
 * Sin frameworks externos. Vanilla JS ES6+.
 */

document.addEventListener('DOMContentLoaded', () => {
  // =========================================================================
  // 1. MENÚ HAMBURGUESA MÓVIL (Drawer lateral)
  // =========================================================================
  const menuToggle = document.getElementById('menuToggle');
  const mobileDrawer = document.getElementById('mobileDrawer');
  const drawerClose = document.getElementById('drawerClose');
  const drawerBackdrop = document.getElementById('drawerBackdrop');
  const drawerLinks = document.querySelectorAll('.mobile-drawer__link');

  function openDrawer() {
    mobileDrawer.classList.add('is-open');
    mobileDrawer.setAttribute('aria-hidden', 'false');
    menuToggle.setAttribute('aria-expanded', 'true');
    drawerBackdrop.hidden = false;
  }

  function closeDrawer() {
    mobileDrawer.classList.remove('is-open');
    mobileDrawer.setAttribute('aria-hidden', 'true');
    menuToggle.setAttribute('aria-expanded', 'false');
    drawerBackdrop.hidden = true;
  }

  menuToggle.addEventListener('click', openDrawer);
  drawerClose.addEventListener('click', closeDrawer);
  drawerBackdrop.addEventListener('click', closeDrawer);

  // Cerrar el menú móvil al hacer clic en una sección
  drawerLinks.forEach((link) => {
    link.addEventListener('click', closeDrawer);
  });

  // =========================================================================
  // 2. CARRUSEL DE RESEÑAS EN MÓVIL (Sincronización con indicadores)
  // =========================================================================
  const reviewsTrack = document.getElementById('reviewsTrack');
  const reviewDots = document.querySelectorAll('.reviews__dot');

  reviewDots.forEach((dot) => {
    dot.addEventListener('click', () => {
      const index = Number(dot.dataset.index);
      const cardWidth = reviewsTrack.offsetWidth;
      reviewsTrack.scrollTo({
        left: index * cardWidth,
        behavior: 'smooth'
      });
    });
  });

  reviewsTrack.addEventListener('scroll', () => {
    const index = Math.round(reviewsTrack.scrollLeft / reviewsTrack.offsetWidth);
    reviewDots.forEach((dot, i) => {
      dot.classList.toggle('is-active', i === index);
    });
  });

  // =========================================================================
  // 3. PRESELECCIÓN DE SERVICIO DESDE TARJETAS (Etapa Evaluación -> Reserva)
  // =========================================================================
  const serviceButtons = document.querySelectorAll('.service-card__btn');
  const serviceSelect = document.getElementById('serviceSelect');
  const bookingSection = document.getElementById('reservar');

  serviceButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const selectedService = btn.dataset.service;
      serviceSelect.value = selectedService;
      clearFieldError(serviceSelect, 'errorServiceSelect');
      bookingSection.scrollIntoView({ behavior: 'smooth' });
    });
  });

  // =========================================================================
  // 4. CONFIGURACIÓN DE FECHA MÍNIMA Y SELECTOR DE HORARIOS
  // =========================================================================
  const appointmentDate = document.getElementById('appointmentDate');
  const timeSlots = document.querySelectorAll('.time-slot:not(:disabled)');
  const selectedTimeInput = document.getElementById('selectedTime');

  // Establecer hoy como fecha mínima para evitar reservas en el pasado
  const today = new Date().toISOString().split('T')[0];
  appointmentDate.setAttribute('min', today);
  appointmentDate.value = today;

  // Selección táctil de horarios disponibles
  timeSlots.forEach((slot) => {
    slot.addEventListener('click', () => {
      timeSlots.forEach((s) => s.classList.remove('is-selected'));
      slot.classList.add('is-selected');
      selectedTimeInput.value = slot.dataset.time;
      document.getElementById('errorSelectedTime').textContent = '';
    });
  });

  // =========================================================================
  // 5. VALIDACIÓN DEL FORMULARIO Y MODAL DE CONFIRMACIÓN (Etapas 3, 4 y 5)
  // =========================================================================
  const bookingForm = document.getElementById('bookingForm');
  const ownerName = document.getElementById('ownerName');
  const ownerPhone = document.getElementById('ownerPhone');
  const petName = document.getElementById('petName');
  const petType = document.getElementById('petType');

  const confirmationModal = document.getElementById('confirmationModal');
  const modalSummary = document.getElementById('modalSummary');
  const closeModalBtn = document.getElementById('closeModalBtn');
  const reminderCheckbox = document.getElementById('reminderCheckbox');
  const reminderFeedback = document.getElementById('reminderFeedback');

  function setFieldError(inputEl, errorId, message) {
    if (inputEl) inputEl.classList.add('is-invalid');
    document.getElementById(errorId).textContent = message;
  }

  function clearFieldError(inputEl, errorId) {
    if (inputEl) inputEl.classList.remove('is-invalid');
    document.getElementById(errorId).textContent = '';
  }

  // Limpiar errores mientras el usuario escribe
  [
    [ownerName, 'errorOwnerName'],
    [ownerPhone, 'errorOwnerPhone'],
    [petName, 'errorPetName'],
    [petType, 'errorPetType'],
    [serviceSelect, 'errorServiceSelect'],
    [appointmentDate, 'errorAppointmentDate']
  ].forEach(([el, errId]) => {
    el.addEventListener('input', () => clearFieldError(el, errId));
  });

  bookingForm.addEventListener('submit', (e) => {
    e.preventDefault();
    let isValid = true;

    // Validar nombre del dueño
    if (ownerName.value.trim().length < 2) {
      setFieldError(ownerName, 'errorOwnerName', 'Ingresa tu nombre completo.');
      isValid = false;
    }

    // Validar teléfono (mínimo 9 dígitos para Perú)
    const cleanPhone = ownerPhone.value.replace(/\D/g, '');
    if (cleanPhone.length < 9) {
      setFieldError(ownerPhone, 'errorOwnerPhone', 'Ingresa un número de celular válido (9 dígitos).');
      isValid = false;
    }

    // Validar nombre de mascota
    if (petName.value.trim().length < 1) {
      setFieldError(petName, 'errorPetName', 'Ingresa el nombre de tu mascota.');
      isValid = false;
    }

    // Validar tipo de mascota
    if (!petType.value) {
      setFieldError(petType, 'errorPetType', 'Selecciona si es perro o gato.');
      isValid = false;
    }

    // Validar servicio
    if (!serviceSelect.value) {
      setFieldError(serviceSelect, 'errorServiceSelect', 'Elige un servicio veterinario.');
      isValid = false;
    }

    // Validar fecha
    if (!appointmentDate.value) {
      setFieldError(appointmentDate, 'errorAppointmentDate', 'Selecciona una fecha.');
      isValid = false;
    }

    // Validar horario seleccionado
    if (!selectedTimeInput.value) {
      document.getElementById('errorSelectedTime').textContent = 'Selecciona un horario disponible.';
      isValid = false;
    }

    if (!isValid) return;

    // Formatear fecha legible (DD/MM/YYYY)
    const [year, month, day] = appointmentDate.value.split('-');
    const formattedDate = `${day}/${month}/${year}`;

    // Construir resumen de confirmación (Etapa 4: Alivio)
    modalSummary.innerHTML = `
      <div><strong>Dueño:</strong> ${escapeHTML(ownerName.value.trim())} (${escapeHTML(ownerPhone.value.trim())})</div>
      <div><strong>Mascota:</strong> ${escapeHTML(petName.value.trim())} (${escapeHTML(petType.value)})</div>
      <div><strong>Servicio:</strong> ${escapeHTML(serviceSelect.value)}</div>
      <div><strong>Fecha y hora:</strong> ${formattedDate} a las ${escapeHTML(selectedTimeInput.value)}</div>
      <div><strong>Clínica:</strong> PatitasVet - Av. José Larco 742, Miraflores</div>
    `;

    // Mostrar modal
    confirmationModal.hidden = false;
    closeModalBtn.focus();
  });

  // Interacción de recordatorio post-servicio (Etapa 5)
  reminderCheckbox.addEventListener('change', () => {
    if (reminderCheckbox.checked) {
      reminderFeedback.textContent = 'Recordatorio activado para la cita y próxima vacuna de tu mascota.';
      reminderFeedback.style.color = 'var(--color-success)';
    } else {
      reminderFeedback.textContent = 'No recibirás recordatorios automáticos.';
      reminderFeedback.style.color = 'var(--color-text-muted)';
    }
  });

  // Cerrar modal y reiniciar formulario
  closeModalBtn.addEventListener('click', () => {
    confirmationModal.hidden = true;
    bookingForm.reset();
    appointmentDate.value = today;
    selectedTimeInput.value = '';
    timeSlots.forEach((s) => s.classList.remove('is-selected'));
  });

  // Escapar caracteres HTML para seguridad básica
  function escapeHTML(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
  }
});