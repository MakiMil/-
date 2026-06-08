// Notes App - Main Logic

class NotesApp {
    constructor() {
        this.notes = this.loadNotes();
        this.currentNoteId = null;
        this.selectedColor = '#ffffff';
        this.reminderTimeouts = new Map();
        
        // Calendar state
        this.currentDate = new Date();
        this.selectedCalendarDate = null;
        this.currentReminderId = null;
        this.selectedReminderColor = '#fef3c7';
        
        this.init();
        this.requestNotificationPermission();
    }

    init() {
        this.cacheElements();
        this.bindEvents();
        this.renderNotes();
        this.renderCalendar();
        // Only render day notes if elements exist
        if (this.elements.dayNotesSection) {
            this.renderDayNotes(new Date().toISOString().split('T')[0]);
        }
        this.startReminderChecker();
        this.registerServiceWorker();
    }

    cacheElements() {
        this.elements = {
            // Tabs
            headerTitle: document.getElementById('headerTitle'),
            tabsContainer: document.querySelector('.tabs-container'),
            tabBtns: document.querySelectorAll('.tab-btn'),
            notesTab: document.getElementById('notesTab'),
            calendarTab: document.getElementById('calendarTab'),
            
            // Notes
            notesList: document.getElementById('notesList'),
            notesContainer: document.getElementById('notesContainer'),
            emptyState: document.getElementById('emptyState'),
            addNoteBtn: document.getElementById('addNoteBtn'),
            noteModal: document.getElementById('noteModal'),
            closeModal: document.getElementById('closeModal'),
            modalTitle: document.getElementById('modalTitle'),
            noteTitle: document.getElementById('noteTitle'),
            noteContent: document.getElementById('noteContent'),
            reminderToggle: document.getElementById('reminderToggle'),
            reminderDatetime: document.getElementById('reminderDatetime'),
            reminderTime: document.getElementById('reminderTime'),
            colorBtns: document.querySelectorAll('.color-btn'),
            saveNoteBtn: document.getElementById('saveNoteBtn'),
            deleteNoteBtn: document.getElementById('deleteNoteBtn'),
            searchInput: document.getElementById('searchInput'),
            
            // Calendar
            calendarTitle: document.getElementById('calendarTitle'),
            calendarGrid: document.getElementById('calendarGrid'),
            prevMonth: document.getElementById('prevMonth'),
            nextMonth: document.getElementById('nextMonth'),
            
            // Day Notes Section
            dayNotesSection: document.getElementById('dayNotesSection'),
            dayNotesTitle: document.getElementById('dayNotesTitle'),
            dayNotesCount: document.getElementById('dayNotesCount'),
            dayNotesList: document.getElementById('dayNotesList'),
            addDayNoteBtn: document.getElementById('addDayNoteBtn'),
            
            // Reminder Modal
            reminderModal: document.getElementById('reminderModal'),
            closeReminderModal: document.getElementById('closeReminderModal'),
            reminderModalTitle: document.getElementById('reminderModalTitle'),
            selectedDateDisplay: document.getElementById('selectedDateDisplay'),
            reminderTitle: document.getElementById('reminderTitle'),
            reminderContent: document.getElementById('reminderContent'),
            reminderTimeOnly: document.getElementById('reminderTimeOnly'),
            colorBtnsRem: document.querySelectorAll('.color-btn-rem'),
            saveReminderBtn: document.getElementById('saveReminderBtn'),
            deleteReminderBtn: document.getElementById('deleteReminderBtn'),
            
            // Day Details Modal
            dayDetailsModal: document.getElementById('dayDetailsModal'),
            closeDayDetails: document.getElementById('closeDayDetails'),
            dayDetailsTitle: document.getElementById('dayDetailsTitle'),
            dayRemindersList: document.getElementById('dayRemindersList'),
            addReminderFromDay: document.getElementById('addReminderFromDay'),
            
            // Common
            toast: document.getElementById('toast'),
            toastMessage: document.getElementById('toastMessage'),
            notificationBtn: document.getElementById('notificationBtn'),
            notificationsModal: document.getElementById('notificationsModal'),
            closeNotifications: document.getElementById('closeNotifications'),
            notificationsList: document.getElementById('notificationsList'),
            notificationBadge: document.getElementById('notificationBadge')
        };
    }

    bindEvents() {
        // Tab switching
        this.elements.tabBtns.forEach(btn => {
            btn.addEventListener('click', () => this.switchTab(btn.dataset.tab));
        });

        // Notes functionality
        this.elements.addNoteBtn.addEventListener('click', () => this.openModal());
        this.elements.closeModal.addEventListener('click', () => this.closeModal());
        this.elements.noteModal.addEventListener('click', (e) => {
            if (e.target === this.elements.noteModal) this.closeModal();
        });
        this.elements.saveNoteBtn.addEventListener('click', () => this.saveNote());
        this.elements.deleteNoteBtn.addEventListener('click', () => this.deleteNote());
        
        this.elements.reminderToggle.addEventListener('change', (e) => {
            this.elements.reminderDatetime.classList.toggle('show', e.target.checked);
        });

        this.elements.colorBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                this.elements.colorBtns.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                this.selectedColor = btn.dataset.color;
            });
        });

        this.elements.searchInput.addEventListener('input', (e) => this.filterNotes(e.target.value));
        
        // Calendar functionality
        this.elements.prevMonth.addEventListener('click', () => this.changeMonth(-1));
        this.elements.nextMonth.addEventListener('click', () => this.changeMonth(1));
        
        // Reminder modal (from calendar)
        this.elements.closeReminderModal.addEventListener('click', () => this.closeReminderModalFn());
        this.elements.reminderModal.addEventListener('click', (e) => {
            if (e.target === this.elements.reminderModal) this.closeReminderModalFn();
        });
        this.elements.saveReminderBtn.addEventListener('click', () => this.saveReminder());
        this.elements.deleteReminderBtn.addEventListener('click', () => this.deleteReminder());

        this.elements.colorBtnsRem.forEach(btn => {
            btn.addEventListener('click', () => {
                this.elements.colorBtnsRem.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                this.selectedReminderColor = btn.dataset.color;
            });
        });
        
        // Day details modal
        if (this.elements.closeDayDetails) {
            this.elements.closeDayDetails.addEventListener('click', () => this.closeDayDetailsModal());
        }
        if (this.elements.dayDetailsModal) {
            this.elements.dayDetailsModal.addEventListener('click', (e) => {
                if (e.target === this.elements.dayDetailsModal) this.closeDayDetailsModal();
            });
        }
        if (this.elements.addReminderFromDay) {
            this.elements.addReminderFromDay.addEventListener('click', () => {
                this.closeDayDetailsModal();
                this.openReminderModal(this.selectedCalendarDate);
            });
        }
        
        // Add day note button
        if (this.elements.addDayNoteBtn) {
            this.elements.addDayNoteBtn.addEventListener('click', () => {
                this.openReminderModal(this.selectedCalendarDate || new Date().toISOString().split('T')[0]);
            });
        }
        
        // Notifications
        this.elements.notificationBtn.addEventListener('click', () => this.openNotificationsModal());
        this.elements.closeNotifications.addEventListener('click', () => this.closeNotificationsModal());
        this.elements.notificationsModal.addEventListener('click', (e) => {
            if (e.target === this.elements.notificationsModal) this.closeNotificationsModal();
        });

        // Handle back button on mobile
        window.addEventListener('popstate', () => {
            if (this.elements.noteModal.classList.contains('show')) {
                this.closeModal();
            } else if (this.elements.notificationsModal.classList.contains('show')) {
                this.closeNotificationsModal();
            } else if (this.elements.reminderModal.classList.contains('show')) {
                this.closeReminderModalFn();
            } else if (this.elements.dayDetailsModal.classList.contains('show')) {
                this.closeDayDetailsModal();
            }
        });
    }
    
    switchTab(tabName) {
        // Update tab buttons
        if (this.elements.tabBtns) {
            this.elements.tabBtns.forEach(btn => {
                btn.classList.toggle('active', btn.dataset.tab === tabName);
            });
        }
        
        // Update content
        if (this.elements.notesTab) {
            this.elements.notesTab.classList.toggle('active', tabName === 'notes');
        }
        if (this.elements.calendarTab) {
            this.elements.calendarTab.classList.toggle('active', tabName === 'calendar');
        }
        
        // Update header title
        if (this.elements.headerTitle) {
            this.elements.headerTitle.textContent = tabName === 'notes' ? '📝 Мои заметки' : '📅 Календарь';
        }
        
        // Re-render calendar if switching to calendar tab
        if (tabName === 'calendar') {
            this.renderCalendar();
            // Render today's notes
            const today = new Date().toISOString().split('T')[0];
            this.renderDayNotes(today);
            this.selectedCalendarDate = today;
        }
    }
    
    loadNotes() {
        const saved = localStorage.getItem('notes');
        return saved ? JSON.parse(saved) : [];
    }

    saveNotes() {
        localStorage.setItem('notes', JSON.stringify(this.notes));
        this.updateNotificationBadge();
    }

    requestNotificationPermission() {
        if ('Notification' in window && Notification.permission === 'default') {
            Notification.requestPermission();
        }
    }

    openModal(noteId = null) {
        this.currentNoteId = noteId;
        const note = noteId ? this.notes.find(n => n.id === noteId) : null;

        if (note) {
            this.elements.modalTitle.textContent = 'Редактировать заметку';
            this.elements.noteTitle.value = note.title;
            this.elements.noteContent.value = note.content;
            this.elements.reminderToggle.checked = !!note.reminder;
            this.elements.reminderDatetime.classList.toggle('show', !!note.reminder);
            if (note.reminder) {
                this.elements.reminderTime.value = note.reminder;
            }
            this.elements.deleteNoteBtn.style.display = 'flex';
            
            // Set color
            this.elements.colorBtns.forEach(btn => {
                btn.classList.toggle('active', btn.dataset.color === note.color);
            });
            this.selectedColor = note.color || '#ffffff';
        } else {
            this.elements.modalTitle.textContent = 'Новая заметка';
            this.elements.noteTitle.value = '';
            this.elements.noteContent.value = '';
            this.elements.reminderToggle.checked = false;
            this.elements.reminderDatetime.classList.remove('show');
            this.elements.reminderTime.value = '';
            this.elements.deleteNoteBtn.style.display = 'none';
            
            this.elements.colorBtns.forEach(btn => {
                btn.classList.toggle('active', btn.dataset.color === '#ffffff');
            });
            this.selectedColor = '#ffffff';
        }

        this.elements.noteModal.classList.add('show');
        this.elements.noteTitle.focus();
        
        // Push state for back button
        history.pushState({ modal: 'note' }, '');
    }

    closeModal() {
        this.elements.noteModal.classList.remove('show');
        this.currentNoteId = null;
        
        // Remove the state we added
        if (history.state?.modal === 'note') {
            history.back();
        }
    }

    openNotificationsModal() {
        this.renderNotifications();
        this.elements.notificationsModal.classList.add('show');
        history.pushState({ modal: 'notifications' }, '');
    }

    closeNotificationsModal() {
        this.elements.notificationsModal.classList.remove('show');
        if (history.state?.modal === 'notifications') {
            history.back();
        }
    }

    saveNote() {
        const title = this.elements.noteTitle.value.trim();
        const content = this.elements.noteContent.value.trim();
        const reminder = this.elements.reminderToggle.checked ? this.elements.reminderTime.value : null;

        if (!title && !content) {
            this.showToast('Введите заголовок или текст');
            return;
        }

        if (reminder) {
            const reminderDate = new Date(reminder);
            if (reminderDate <= new Date()) {
                this.showToast('Выберите время в будущем');
                return;
            }
        }

        if (this.currentNoteId) {
            // Update existing note
            const index = this.notes.findIndex(n => n.id === this.currentNoteId);
            if (index !== -1) {
                this.notes[index] = {
                    ...this.notes[index],
                    title,
                    content,
                    reminder,
                    color: this.selectedColor,
                    updatedAt: new Date().toISOString()
                };
                this.showToast('Заметка обновлена');
            }
        } else {
            // Create new note
            const note = {
                id: Date.now().toString(),
                title,
                content,
                color: this.selectedColor,
                reminder,
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString()
            };
            this.notes.unshift(note);
            this.showToast('Заметка создана');
        }

        this.saveNotes();
        this.renderNotes();
        this.renderCalendar();
        this.renderDayNotes(this.selectedCalendarDate || new Date().toISOString().split('T')[0]);
        this.closeModal();
    }
    
    deleteNote() {
        if (!this.currentNoteId) return;

        const index = this.notes.findIndex(n => n.id === this.currentNoteId);
        if (index !== -1) {
            this.notes.splice(index, 1);
            this.saveNotes();
            this.renderNotes();
            this.renderCalendar();
            this.renderDayNotes(this.selectedCalendarDate || new Date().toISOString().split('T')[0]);
            this.closeModal();
            this.showToast('Заметка удалена');
        }
    }
    
    renderNotes(filterText = '') {
        const filteredNotes = this.notes.filter(note => {
            const searchLower = filterText.toLowerCase();
            return note.title.toLowerCase().includes(searchLower) ||
                   note.content.toLowerCase().includes(searchLower);
        });

        if (filteredNotes.length === 0) {
            this.elements.emptyState.classList.add('show');
            this.elements.notesList.innerHTML = '';
            return;
        }

        this.elements.emptyState.classList.remove('show');
        
        this.elements.notesList.innerHTML = filteredNotes.map(note => {
            const date = new Date(note.updatedAt).toLocaleDateString('ru-RU', {
                day: 'numeric',
                month: 'short'
            });
            
            const hasReminder = note.reminder && new Date(note.reminder) > new Date();
            const reminderTime = hasReminder ? this.formatReminderTime(note.reminder) : '';

            return `
                <div class="note-card" style="background-color: ${note.color}" data-id="${note.id}">
                    <div class="note-card-header">
                        <span class="note-card-title">${this.escapeHtml(note.title) || 'Без названия'}</span>
                        <span class="note-card-date">${date}</span>
                    </div>
                    <div class="note-card-content">${this.escapeHtml(note.content)}</div>
                    ${hasReminder ? `
                        <div class="note-card-footer">
                            <div class="reminder-indicator">
                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                    <circle cx="12" cy="12" r="10"/>
                                    <path d="M12 6v6l4 2"/>
                                </svg>
                                <span>${reminderTime}</span>
                            </div>
                        </div>
                    ` : ''}
                </div>
            `;
        }).join('');

        // Add click handlers
        this.elements.notesList.querySelectorAll('.note-card').forEach(card => {
            card.addEventListener('click', () => this.openModal(card.dataset.id));
        });

        this.updateNotificationBadge();
    }

    filterNotes(text) {
        this.renderNotes(text);
    }

    formatReminderTime(reminder) {
        const date = new Date(reminder);
        const now = new Date();
        const diff = date - now;
        
        if (diff < 60000) return 'Сейчас';
        if (diff < 3600000) return `через ${Math.round(diff / 60000)} мин`;
        if (diff < 86400000) return `через ${Math.round(diff / 3600000)} ч`;
        
        return date.toLocaleDateString('ru-RU', {
            day: 'numeric',
            month: 'short',
            hour: '2-digit',
            minute: '2-digit'
        });
    }

    startReminderChecker() {
        setInterval(() => this.checkReminders(), 30000); // Check every 30 seconds
        this.checkReminders(); // Check immediately
    }

    checkReminders() {
        const now = new Date();
        
        this.notes.forEach(note => {
            if (note.reminder && !note.reminderNotified) {
                const reminderDate = new Date(note.reminder);
                if (reminderDate <= now) {
                    this.sendNotification(note);
                    note.reminderNotified = true;
                    this.saveNotes();
                    this.renderNotes();
                }
            }
        });
    }

    sendNotification(note) {
        if ('Notification' in window && Notification.permission === 'granted') {
            new Notification('🔔 Напоминание', {
                body: note.title || note.content,
                icon: '/icon-192.png',
                badge: '/icon-192.png',
                tag: note.id
            });
        }
        
        // Also show in-app toast
        this.showToast(`Напоминание: ${note.title || note.content.substring(0, 30)}`);
    }

    renderNotifications() {
        const upcomingReminders = this.notes
            .filter(note => note.reminder && new Date(note.reminder) > new Date())
            .sort((a, b) => new Date(a.reminder) - new Date(b.reminder));

        if (upcomingReminders.length === 0) {
            this.elements.notificationsList.innerHTML = '<p class="no-notifications">Нет активных напоминаний</p>';
            return;
        }

        this.elements.notificationsList.innerHTML = upcomingReminders.map(note => {
            const date = new Date(note.reminder).toLocaleString('ru-RU', {
                day: 'numeric',
                month: 'short',
                hour: '2-digit',
                minute: '2-digit'
            });
            
            return `
                <div class="notification-item" data-id="${note.id}">
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <circle cx="12" cy="12" r="10"/>
                        <path d="M12 6v6l4 2"/>
                    </svg>
                    <div class="notification-item-content">
                        <div class="notification-item-title">${this.escapeHtml(note.title) || 'Без названия'}</div>
                        <div class="notification-item-time">${date}</div>
                    </div>
                </div>
            `;
        }).join('');

        // Add click handlers
        this.elements.notificationsList.querySelectorAll('.notification-item').forEach(item => {
            item.addEventListener('click', () => {
                this.closeNotificationsModal();
                this.openModal(item.dataset.id);
            });
        });
    }

    updateNotificationBadge() {
        const count = this.notes.filter(
            note => note.reminder && new Date(note.reminder) > new Date()
        ).length;
        
        this.elements.notificationBadge.textContent = count;
        this.elements.notificationBadge.style.display = count > 0 ? 'flex' : 'none';
    }

    showToast(message) {
        this.elements.toastMessage.textContent = message;
        this.elements.toast.classList.add('show');
        
        setTimeout(() => {
            this.elements.toast.classList.remove('show');
        }, 3000);
    }

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    registerServiceWorker() {
        if ('serviceWorker' in navigator) {
            navigator.serviceWorker.register('/sw.js?v=2')
                .then((registration) => {
                    console.log('Service Worker registered:', registration.scope);
                })
                .catch((error) => {
                    console.log('Service Worker registration failed:', error);
                });
        }
    }
    
    // ==================== CALENDAR METHODS ====================
    
    renderCalendar() {
        if (!this.elements.calendarTitle || !this.elements.calendarGrid) return;
        
        const year = this.currentDate.getFullYear();
        const month = this.currentDate.getMonth();
        
        // Update title
        const monthNames = ['Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь',
                           'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'];
        this.elements.calendarTitle.textContent = `${monthNames[month]} ${year}`;
        
        // Get first day of month and total days
        const firstDay = new Date(year, month, 1).getDay();
        const daysInMonth = new Date(year, month + 1, 0).getDate();
        const today = new Date();
        
        // Adjust for Monday start (Russian calendar)
        const startOffset = firstDay === 0 ? 6 : firstDay - 1;
        
        // Get reminders count per day
        const remindersByDay = this.getRemindersByDay(year, month);
        
        // Build calendar grid
        let html = '';
        
        // Empty cells for days before the first day
        for (let i = 0; i < startOffset; i++) {
            html += '<div class="calendar-day empty"></div>';
        }
        
        // Days of the month
        for (let day = 1; day <= daysInMonth; day++) {
            const dateKey = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
            const reminderCount = remindersByDay[dateKey] || 0;
            const isToday = day === today.getDate() && month === today.getMonth() && year === today.getFullYear();
            const isWeekend = new Date(year, month, day).getDay() === 0 || new Date(year, month, day).getDay() === 6;
            
            let classes = 'calendar-day';
            if (isToday) classes += ' today';
            if (isWeekend) classes += ' weekend';
            if (reminderCount === 1) classes += ' has-one';
            if (reminderCount > 1) classes += ' has-many';
            
            const eventIndicator = reminderCount === 1 ? '<span class="event-dot"></span>' : '';
            
            html += `
                <div class="${classes}" data-date="${dateKey}">
                    <span class="day-number">${day}</span>
                    ${eventIndicator}
                </div>
            `;
        }
        
        this.elements.calendarGrid.innerHTML = html;
        
        // Add click handlers
        this.elements.calendarGrid.querySelectorAll('.calendar-day:not(.empty)').forEach(day => {
            day.addEventListener('click', () => this.onDayClick(day.dataset.date));
        });
    }
    
    getRemindersByDay(year, month) {
        const remindersByDay = {};
        
        this.notes.forEach(note => {
            if (note.reminder) {
                const reminderDate = new Date(note.reminder);
                if (reminderDate.getFullYear() === year && reminderDate.getMonth() === month) {
                    const dateKey = `${year}-${String(reminderDate.getMonth() + 1).padStart(2, '0')}-${String(reminderDate.getDate()).padStart(2, '0')}`;
                    remindersByDay[dateKey] = (remindersByDay[dateKey] || 0) + 1;
                }
            }
        });
        
        return remindersByDay;
    }
    
    changeMonth(delta) {
        this.currentDate.setMonth(this.currentDate.getMonth() + delta);
        this.renderCalendar();
    }
    
    onDayClick(dateKey) {
        this.selectedCalendarDate = dateKey;
        this.renderDayNotes(dateKey); // Update notes section below calendar
        const reminders = this.getRemindersForDay(dateKey);
        
        if (reminders.length === 0) {
            // No reminders, open modal to create one
            this.openReminderModal(dateKey);
        } else if (reminders.length === 1) {
            // One reminder, open edit modal
            this.openReminderModal(dateKey, reminders[0].id);
        } else {
            // Multiple reminders, show day details
            this.openDayDetailsModal(dateKey, reminders);
        }
    }
    
    getRemindersForDay(dateKey) {
        return this.notes.filter(note => {
            if (!note.reminder) return false;
            const reminderDate = new Date(note.reminder);
            const noteDateKey = `${reminderDate.getFullYear()}-${String(reminderDate.getMonth() + 1).padStart(2, '0')}-${String(reminderDate.getDate()).padStart(2, '0')}`;
            return noteDateKey === dateKey;
        }).sort((a, b) => new Date(a.reminder) - new Date(b.reminder));
    }
    
    openReminderModal(dateKey, reminderId = null) {
        this.currentReminderId = reminderId;
        const note = reminderId ? this.notes.find(n => n.id === reminderId) : null;
        
        // Format date for display
        const date = new Date(dateKey + 'T00:00:00');
        const dateStr = date.toLocaleDateString('ru-RU', {
            weekday: 'long',
            day: 'numeric',
            month: 'long'
        });
        this.elements.selectedDateDisplay.textContent = `📅 ${dateStr.charAt(0).toUpperCase() + dateStr.slice(1)}`;
        
        if (note) {
            this.elements.reminderModalTitle.textContent = '✏️ Редактировать напоминание';
            this.elements.reminderTitle.value = note.title;
            this.elements.reminderContent.value = note.content;
            this.elements.deleteReminderBtn.style.display = 'flex';
            
            // Set time
            if (note.reminder) {
                const reminderTime = new Date(note.reminder);
                this.elements.reminderTimeOnly.value = 
                    `${String(reminderTime.getHours()).padStart(2, '0')}:${String(reminderTime.getMinutes()).padStart(2, '0')}`;
            }
            
            // Set color
            this.elements.colorBtnsRem.forEach(btn => {
                btn.classList.toggle('active', btn.dataset.color === note.color);
            });
            this.selectedReminderColor = note.color || '#fef3c7';
        } else {
            this.elements.reminderModalTitle.textContent = '📅 Новое напоминание';
            this.elements.reminderTitle.value = '';
            this.elements.reminderContent.value = '';
            this.elements.reminderTimeOnly.value = '09:00';
            this.elements.deleteReminderBtn.style.display = 'none';
            
            this.elements.colorBtnsRem.forEach(btn => {
                btn.classList.toggle('active', btn.dataset.color === '#fef3c7');
            });
            this.selectedReminderColor = '#fef3c7';
        }
        
        this.elements.reminderModal.classList.add('show');
        this.elements.reminderTitle.focus();
        history.pushState({ modal: 'reminder' }, '');
    }
    
    closeReminderModalFn() {
        this.elements.reminderModal.classList.remove('show');
        this.currentReminderId = null;
        if (history.state?.modal === 'reminder') {
            history.back();
        }
    }
    
    saveReminder() {
        const title = this.elements.reminderTitle.value.trim();
        const content = this.elements.reminderContent.value.trim();
        const time = this.elements.reminderTimeOnly.value;
        
        if (!title && !content) {
            this.showToast('Введите название напоминания');
            return;
        }
        
        if (!this.selectedCalendarDate) {
            this.showToast('Выберите дату');
            return;
        }
        
        // Create datetime from date and time
        const [hours, minutes] = time.split(':');
        const reminderDate = new Date(this.selectedCalendarDate + 'T' + hours + ':' + minutes);
        
        if (reminderDate <= new Date() && !this.currentReminderId) {
            this.showToast('Выберите время в будущем');
            return;
        }
        
        if (this.currentReminderId) {
            // Update existing
            const index = this.notes.findIndex(n => n.id === this.currentReminderId);
            if (index !== -1) {
                this.notes[index] = {
                    ...this.notes[index],
                    title,
                    content,
                    reminder: reminderDate.toISOString(),
                    color: this.selectedReminderColor,
                    reminderNotified: false,
                    updatedAt: new Date().toISOString()
                };
                this.showToast('Напоминание обновлено');
            }
        } else {
            // Create new
            const note = {
                id: Date.now().toString(),
                title,
                content,
                color: this.selectedReminderColor,
                reminder: reminderDate.toISOString(),
                reminderNotified: false,
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString()
            };
            this.notes.push(note);
            this.showToast('Напоминание создано');
        }
        
        this.saveNotes();
        this.renderCalendar();
        this.renderNotes();
        this.renderDayNotes(this.selectedCalendarDate || new Date().toISOString().split('T')[0]);
        this.closeReminderModalFn();
    }
    
    deleteReminder() {
        if (!this.currentReminderId) return;
        
        const index = this.notes.findIndex(n => n.id === this.currentReminderId);
        if (index !== -1) {
            this.notes.splice(index, 1);
            this.saveNotes();
            this.renderCalendar();
            this.renderNotes();
            this.renderDayNotes(this.selectedCalendarDate || new Date().toISOString().split('T')[0]);
            this.closeReminderModalFn();
            this.showToast('Напоминание удалено');
        }
    }
    
    openDayDetailsModal(dateKey, reminders) {
        this.selectedCalendarDate = dateKey;
        
        // Format date for title
        const date = new Date(dateKey + 'T00:00:00');
        const dateStr = date.toLocaleDateString('ru-RU', {
            weekday: 'long',
            day: 'numeric',
            month: 'long'
        });
        this.elements.dayDetailsTitle.textContent = `📅 ${dateStr.charAt(0).toUpperCase() + dateStr.slice(1)}`;
        
        // Render reminders list
        this.elements.dayRemindersList.innerHTML = reminders.map(note => {
            const reminderTime = new Date(note.reminder);
            const hours = reminderTime.getHours();
            const minutes = reminderTime.getMinutes();
            const ampm = hours >= 12 ? 'ДП' : 'ПП';
            const displayHours = hours % 12 || 12;
            const displayMinutes = String(minutes).padStart(2, '0');
            
            return `
                <div class="day-reminder-item" style="background-color: ${note.color}" data-id="${note.id}">
                    <div class="day-reminder-time">
                        <span class="time">${displayHours}:${displayMinutes}</span>
                        <span class="ampm">${ampm}</span>
                    </div>
                    <div class="day-reminder-content">
                        <div class="day-reminder-title">${this.escapeHtml(note.title)}</div>
                        <div class="day-reminder-desc">${this.escapeHtml(note.content) || 'Нет описания'}</div>
                    </div>
                </div>
            `;
        }).join('');
        
        // Add click handlers
        this.elements.dayRemindersList.querySelectorAll('.day-reminder-item').forEach(item => {
            item.addEventListener('click', () => {
                this.closeDayDetailsModal();
                this.openReminderModal(dateKey, item.dataset.id);
            });
        });
        
        this.elements.dayDetailsModal.classList.add('show');
        history.pushState({ modal: 'dayDetails' }, '');
    }
    
    closeDayDetailsModal() {
        this.elements.dayDetailsModal.classList.remove('show');
        if (history.state?.modal === 'dayDetails') {
            history.back();
        }
    }
    
    renderDayNotes(dateKey) {
        const reminders = this.getRemindersForDay(dateKey);
        
        // Check if elements exist
        if (!this.elements.dayNotesTitle || !this.elements.dayNotesCount || !this.elements.dayNotesList) {
            return;
        }
        
        // Update title
        const date = new Date(dateKey + 'T00:00:00');
        const today = new Date().toISOString().split('T')[0];
        const isToday = dateKey === today;
        
        const dateStr = date.toLocaleDateString('ru-RU', {
            weekday: 'long',
            day: 'numeric',
            month: 'long'
        });
        this.elements.dayNotesTitle.textContent = isToday ? 'Сегодня' : dateStr.charAt(0).toUpperCase() + dateStr.slice(1);
        
        // Update count
        this.elements.dayNotesCount.textContent = reminders.length;
        
        // Render list
        if (reminders.length === 0) {
            this.elements.dayNotesList.innerHTML = `
                <div class="no-day-notes">
                    <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                        <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83"/>
                    </svg>
                    <p>Нет напоминаний на этот день</p>
                </div>
            `;
        } else {
            this.elements.dayNotesList.innerHTML = reminders.map(note => {
                const reminderTime = new Date(note.reminder);
                const hours = reminderTime.getHours();
                const minutes = reminderTime.getMinutes();
                const ampm = hours >= 12 ? 'ДП' : 'ПП';
                const displayHours = hours % 12 || 12;
                const displayMinutes = String(minutes).padStart(2, '0');
                
                return `
                    <div class="day-note-item" style="background-color: ${note.color}" data-id="${note.id}">
                        <div class="day-note-time">
                            <span class="time">${displayHours}:${displayMinutes}</span>
                            <span class="ampm">${ampm}</span>
                        </div>
                        <div class="day-note-content">
                            <div class="day-note-title">${this.escapeHtml(note.title)}</div>
                            <div class="day-note-desc">${this.escapeHtml(note.content) || 'Нет описания'}</div>
                        </div>
                    </div>
                `;
            }).join('');
            
            // Add click handlers
            this.elements.dayNotesList.querySelectorAll('.day-note-item').forEach(item => {
                item.addEventListener('click', () => {
                    this.openReminderModal(this.selectedCalendarDate || dateKey, item.dataset.id);
                });
            });
        }
    }
}
    
// Initialize app
document.addEventListener('DOMContentLoaded', () => {
    window.notesApp = new NotesApp();
    
    // Force service worker update
    if ('serviceWorker' in navigator) {
        navigator.serviceWorker.ready.then((registration) => {
            registration.update();
        });
    }
});
