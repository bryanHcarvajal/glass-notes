
document.addEventListener('DOMContentLoaded', () => {
    const titleBar = document.getElementById('title-bar');
    const pinButton = document.getElementById('pin-button');
    const closeButton = document.getElementById('close-button');
    const sidebar = document.getElementById('sidebar');
    const toggleSidebarBtn = document.getElementById('toggle-sidebar');
    const toggleSidebarIcon = document.getElementById('toggle-sidebar-icon');
    const navNotes = document.getElementById('nav-notes');
    const navCollections = document.getElementById('nav-collections');
    const navNewNote = document.getElementById('nav-new-note');
    const allViews = document.querySelectorAll('.view');
    const viewNotes = document.getElementById('view-notes');
    const viewCollections = document.getElementById('view-collections');
    const viewSingleCollection = document.getElementById('view-single-collection');
    const viewNoteDetail = document.getElementById('view-note-detail');
    const viewEditor = document.getElementById('view-editor');
    const notesGrid = document.getElementById('notes-grid');
    const collectionsGrid = document.getElementById('collections-grid');
    const singleCollectionTitle = document.getElementById('single-collection-title');
    const singleCollectionNotesGrid = document.getElementById('single-collection-notes-grid');
    const btnSaveNote = document.getElementById('btn-save-note');
    const noteTitleInput = document.getElementById('note-title');
    const noteContentInput = document.getElementById('note-content');
    const detailTitle = document.getElementById('detail-note-title');
    const detailContent = document.getElementById('detail-note-content');
    const btnEditNote = document.getElementById('btn-edit-note');
    const btnAddToCollection = document.getElementById('btn-add-to-collection');
    const btnDeleteNote = document.getElementById('btn-delete-note');
    const btnBackToCollections = document.getElementById('btn-back-to-collections');
    const deleteModal = document.getElementById('delete-modal');
    const confirmDeleteBtn = document.getElementById('confirm-delete');
    const cancelDeleteBtn = document.getElementById('cancel-delete');
    const collectionModal = document.getElementById('collection-modal');
    const collectionList = document.getElementById('collection-list');
    const newCollectionNameInput = document.getElementById('new-collection-name');
    const createCollectionBtn = document.getElementById('create-collection-btn');
    const cancelCollectionModalBtn = document.getElementById('cancel-collection-modal');
    const btnOpenCreateCollectionModal = document.getElementById('btn-open-create-collection-modal');
    
    let isEditing = false;
    let currentNoteId = null;
    let itemToDelete = { type: null, id: null };
    

    const getNotes = async () => await window.electronAPI.loadData('notes.json');
    const saveNotes = async (notes) => await window.electronAPI.saveData('notes.json', notes);
    const getCollections = async () => await window.electronAPI.loadData('collections.json');
    const saveCollections = async (collections) => await window.electronAPI.saveData('collections.json', collections);

 
    async function switchView(viewToShow) {
        allViews.forEach(view => view.classList.add('hidden'));
        document.querySelectorAll('.nav-item').forEach(item => item.classList.remove('bg-slate-700/80', 'font-semibold'));
        
        let activeNavItem;
        switch (viewToShow) {
            case 'notes': viewNotes.classList.remove('hidden'); activeNavItem = navNotes; break;
            case 'collections': viewCollections.classList.remove('hidden'); activeNavItem = navCollections; await renderCollectionsGrid(); break;
            case 'single-collection': viewSingleCollection.classList.remove('hidden'); activeNavItem = navCollections; break;
            case 'editor': viewEditor.classList.remove('hidden'); activeNavItem = navNewNote; break;
            case 'detail': viewNoteDetail.classList.remove('hidden'); activeNavItem = navNotes; break;
        }
        
        if (activeNavItem) activeNavItem.classList.add('bg-slate-700/80', 'font-semibold');
    }

    async function renderNotes(notesToRender, grid = notesGrid) {
        const notes = notesToRender || await getNotes();
        grid.innerHTML = '';
        if (notes.length === 0) {
            grid.innerHTML = `<p class="col-span-full text-center text-slate-400 mt-10">No hay notas aquí.</p>`;
            return;
        }
        notes.forEach(note => {
            const noteElement = document.createElement('div');
            noteElement.className = 'p-4 rounded-lg bg-slate-700/50 border border-slate-600 cursor-pointer hover:border-blue-500 h-24 flex flex-col justify-between';
            noteElement.dataset.id = note.id;
            noteElement.innerHTML = `<div><h3 class="font-semibold text-slate-100 truncate pointer-events-none">${note.title || 'Sin título'}</h3><p class="text-xs text-slate-400 mt-1 truncate pointer-events-none">${note.content}</p></div>`;
            noteElement.addEventListener('click', () => showNoteDetail(note.id));
            grid.appendChild(noteElement);
        });
    }

    async function renderCollectionsGrid() {
        const collections = await getCollections();
        const allNotes = await getNotes();
        const grid = collectionsGrid;
        grid.innerHTML = '';
        if (collections.length === 0) {
            grid.innerHTML = `<p class="col-span-full text-center text-slate-400 mt-10">No has creado ninguna colección.</p>`;
            return;
        }
        collections.forEach(collection => {
            const collectionCard = document.createElement('div');
            collectionCard.className = 'relative p-4 rounded-lg bg-slate-700/50 border border-slate-600 group hover:border-purple-500 transition-colors h-24 flex flex-col justify-between cursor-pointer';
            const notesInCollectionCount = allNotes.filter(n => n.collectionId === collection.id).length;
            collectionCard.innerHTML = `<div><h3 class="font-semibold text-slate-100 truncate pointer-events-none">${collection.name}</h3></div><div class="text-xs text-slate-400 pointer-events-none">${notesInCollectionCount} nota(s)</div><button class="delete-collection-btn absolute top-2 right-2 w-6 h-6 bg-red-600 rounded-full text-white opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center font-bold text-lg">&times;</button>`;
            collectionCard.querySelector('.delete-collection-btn').addEventListener('click', (e) => { e.stopPropagation(); itemToDelete = { type: 'collection', id: collection.id }; openModal(deleteModal); });
            collectionCard.addEventListener('click', () => showSingleCollection(collection.id));
            grid.appendChild(collectionCard);
        });
    }

    async function showSingleCollection(collectionId) {
        const collections = await getCollections();
        const notes = await getNotes();
        const collection = collections.find(c => c.id === collectionId);
        if (!collection) return;
        singleCollectionTitle.textContent = collection.name;
        const notesInCollection = notes.filter(note => note.collectionId === collectionId);
        await renderNotes(notesInCollection, singleCollectionNotesGrid);
        await switchView('single-collection');
    }

    async function showNoteDetail(id) {
        const notes = await getNotes();
        const note = notes.find(n => n.id === id);
        if (!note) return;
        currentNoteId = id;
        detailTitle.textContent = note.title || 'Sin título';
        detailContent.textContent = note.content;
        await switchView('detail');
    }

    async function handleSaveNote() {
        const title = noteTitleInput.value.trim();
        const content = noteContentInput.value.trim();
        if (!title && !content) { await switchView('notes'); return; }
        let notes = await getNotes();
        if (isEditing) {
            notes = notes.map(note => note.id === currentNoteId ? { ...note, title, content } : note);
        } else {
            notes.push({ id: Date.now(), title, content, collectionId: null });
        }
        await saveNotes(notes);
        isEditing = false;
        currentNoteId = null;
        await renderNotes();
        await switchView('notes');
    }

    async function handleEditNote() {
        if (!currentNoteId) return;
        const notes = await getNotes();
        const noteToEdit = notes.find(n => n.id === currentNoteId);
        if (!noteToEdit) return;
        isEditing = true;
        noteTitleInput.value = noteToEdit.title;
        noteContentInput.value = noteToEdit.content;
        await switchView('editor');
    }

    async function renderCollectionsInModal() {
        const collections = await getCollections();
        collectionList.innerHTML = '';
        if (collections.length === 0) {
            collectionList.innerHTML = `<p class="text-slate-400 text-center">No hay colecciones.</p>`;
        } else {
            collections.forEach(collection => {
                const el = document.createElement('div');
                el.className = 'p-2 rounded-md hover:bg-slate-700 cursor-pointer';
                el.textContent = collection.name;
                el.dataset.collectionId = collection.id;
                collectionList.appendChild(el);
            });
        }
    }
    
    function openModal(modal) { modal.classList.remove('hidden'); }
    function closeModal(modal) { modal.classList.add('hidden'); }
    
    titleBar.style.webkitAppRegion = 'drag';
    pinButton.style.webkitAppRegion = 'no-drag';
    closeButton.style.webkitAppRegion = 'no-drag';
    toggleSidebarBtn.style.webkitAppRegion = 'no-drag';
    pinButton.addEventListener('click', async () => {
    const isAlwaysOnTop = await window.electronAPI.toggleAlwaysOnTop();

    if (isAlwaysOnTop) {
        pinButton.classList.remove('text-slate-400');
        pinButton.classList.add('text-blue-500');
    } else {
        pinButton.classList.remove('text-blue-500');
        pinButton.classList.add('text-slate-400');
    }
});
    closeButton.addEventListener('click', () => window.electronAPI.closeApp());
    toggleSidebarBtn.addEventListener('click', (e) => { e.preventDefault(); sidebar.classList.toggle('w-48'); sidebar.classList.toggle('w-16'); document.querySelectorAll('.sidebar-text').forEach(el => el.classList.toggle('hidden')); toggleSidebarIcon.classList.toggle('rotate-180'); });

    navNotes.addEventListener('click', async (e) => { e.preventDefault(); await renderNotes(); await switchView('notes'); });
    navCollections.addEventListener('click', async (e) => { e.preventDefault(); await switchView('collections'); });
    navNewNote.addEventListener('click', async (e) => { e.preventDefault(); isEditing = false; currentNoteId = null; noteTitleInput.value = ''; noteContentInput.value = ''; await switchView('editor'); });

    btnSaveNote.addEventListener('click', handleSaveNote);
    btnEditNote.addEventListener('click', handleEditNote);
    btnDeleteNote.addEventListener('click', () => { itemToDelete = { type: 'note', id: currentNoteId }; openModal(deleteModal); });
    btnAddToCollection.addEventListener('click', async () => { if (!currentNoteId) return; await renderCollectionsInModal(); openModal(collectionModal); });
    btnBackToCollections.addEventListener('click', () => switchView('collections'));
    btnOpenCreateCollectionModal.addEventListener('click', async () => { currentNoteId = null; newCollectionNameInput.value = ''; await renderCollectionsInModal(); openModal(collectionModal); });

    confirmDeleteBtn.addEventListener('click', async () => {
        if (!itemToDelete.id) return;
        if (itemToDelete.type === 'note') {
            const notes = await getNotes();
            await saveNotes(notes.filter(note => note.id !== itemToDelete.id));
            await renderNotes();
            await switchView('notes');
        } else if (itemToDelete.type === 'collection') {
            const collections = await getCollections();
            const notes = await getNotes();
            await saveCollections(collections.filter(c => c.id !== itemToDelete.id));
            await saveNotes(notes.map(n => { if (n.collectionId === itemToDelete.id) n.collectionId = null; return n; }));
            await renderCollectionsGrid();
        }
        itemToDelete = { type: null, id: null };
        closeModal(deleteModal);
    });

    cancelDeleteBtn.addEventListener('click', () => { itemToDelete = { type: null, id: null }; closeModal(deleteModal); });

    createCollectionBtn.addEventListener('click', async () => {
        const name = newCollectionNameInput.value.trim();
        if (!name) return;
        const collections = await getCollections();
        await saveCollections([...collections, { id: Date.now(), name }]);
        newCollectionNameInput.value = '';
        if (currentNoteId) {
            await renderCollectionsInModal();
        } else {
            closeModal(collectionModal);
            await renderCollectionsGrid();
        }
    });

    collectionList.addEventListener('click', async (e) => {
        if (e.target.dataset.collectionId && currentNoteId) {
            const collectionId = parseInt(e.target.dataset.collectionId, 10);
            let notes = await getNotes();
            const noteIndex = notes.findIndex(n => n.id === currentNoteId);
            if (noteIndex !== -1) {
                notes[noteIndex].collectionId = collectionId;
                await saveNotes(notes);
                alert('¡Nota añadida a la colección!');
                closeModal(collectionModal);
                currentNoteId = null;
            }
        }
    });
    
    cancelCollectionModalBtn.addEventListener('click', () => { currentNoteId = null; closeModal(collectionModal); });

    const initializeApp = async () => {
        await renderNotes();
        await switchView('notes');
    };
    initializeApp();
});