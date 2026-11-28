import { useState, useEffect } from "react";
import { ImSpinner2 } from "react-icons/im";
import { fetchRequest } from "../../services/Fetch";
import { MdOutlineSpeakerNotes, MdEdit, MdDelete, MdCheck, MdClose, MdAdd, MdAccessTime } from "react-icons/md";

type NotesProps = {
    isOpen:boolean
};

type Note = {
    id:number,
    title:string,
    note:string,
    date:string,
    time:string
};

const Notes = ({isOpen}:NotesProps) =>{

    const [notes,setNotes] = useState<Note[]>([]);
    const [noteTitle,setNoteTitle] = useState("");
    const [noteText,setNoteText] = useState("");
    const [showForm,setShowForm] = useState(false);
    const [editId,setEditId] = useState<number | null>(null);
    const [submitting,setSubmitting] = useState(false);
    const [submitError,setSubmitError] = useState<string | null>(null);
    const [search,setSearch] = useState("");
    const [deletingId,setDeletingId] = useState<number | null>(null);
    const [deleteError,setDeleteError] = useState<{id:number,message:string} | null>(null);
    const [loading,setLoading] = useState(false);
    const [loadError,setLoadError] = useState<string | null>(null);

    const loadNotes = async () =>{
        setLoadError(null);
        setLoading(true);

        const response = await fetchRequest({
            path:"notes/list",
            auth:true,
            method:"GET"
        });

        setLoading(false);

        if(response.request){
            setNotes((response.data as any)?.data ?? []);
        }else{
            setLoadError("Could not load notes.");
        }
    }

    useEffect(()=>{
        if(isOpen){
            loadNotes();
        }else{
            closeForm();
        }
    },[isOpen]);

    const closeForm = () =>{
        setShowForm(false);
        setEditId(null);
        setNoteTitle("");
        setNoteText("");
        setSubmitError(null);
    }

    const openAddForm = () =>{
        closeForm();
        setShowForm(true);
    }

    const startEdit = (note:Note) =>{
        setEditId(note.id);
        setNoteTitle(note.title ?? "");
        setNoteText(note.note ?? "");
        setSubmitError(null);
        setShowForm(true);
    }

    const addNote = async () =>{
        setSubmitError(null);
        setSubmitting(true);

        const response = await fetchRequest({
            path:"notes/add",
            auth:true,
            method:"POST",
            body:{
                title:noteTitle.trim(),
                note:noteText.trim()
            }
        });

        setSubmitting(false);

        if(response.request){
            loadNotes();
            closeForm();
        }else{
            setSubmitError("Could not save the note. Please try again.");
        }
    }

    const updateNote = async () =>{
        setSubmitError(null);
        setSubmitting(true);

        const response = await fetchRequest({
            path:"notes/update",
            auth:true,
            method:"POST",
            body:{
                note_id:editId,
                title:noteTitle.trim(),
                note:noteText.trim()
            }
        });

        setSubmitting(false);

        if(response.request){
            setNotes((prev)=>prev.map((note)=>note.id===editId?{...note,title:noteTitle.trim(),note:noteText.trim()}:note));
            closeForm();
            loadNotes();
        }else{
            setSubmitError("Could not update the note. Please try again.");
        }
    }

    const submitForm = () =>{
        if(!noteText.trim() || submitting) return;
        if(editId!==null){
            updateNote();
        }else{
            addNote();
        }
    }

    const deleteNote = async (id:number) =>{
        if(deletingId!==null) return;

        setDeleteError(null);
        setDeletingId(id);

        const response = await fetchRequest({
            path:"notes/delete",
            auth:true,
            method:"POST",
            body:{
                note_id:id
            }
        });

        setDeletingId(null);

        if(response.request){
            setNotes((prev)=>prev.filter((note)=>note.id!==id));
            if(editId===id) closeForm();
        }else{
            setDeleteError({id,message:"Could not delete. Please try again."});
        }
    }

    const searchText = search.trim().toLowerCase();
    const filteredNotes = searchText
        ? notes.filter((note)=>(note.title ?? "").toLowerCase().includes(searchText) || (note.note ?? "").toLowerCase().includes(searchText))
        : notes;

    const isEditing = editId!==null;
    const iconButton = "p-1 rounded-sm cursor-pointer transition-colors";

    return(
        <div className={`fixed left-4 right-4 mt-3 sm:absolute sm:left-auto sm:w-md bg-slate-900 border border-slate-700 rounded-lg shadow-2xl shadow-black/50 overflow-hidden ${isOpen?"block":"hidden"}`}>

            {/* Toolbar */}
            <div className="flex items-center gap-3 px-3 py-2 border-b border-slate-700">
                <div className="flex items-center gap-2 text-slate-200 text-sm font-medium select-none shrink-0">
                    {loading?<ImSpinner2 size={18} className="animate-spin text-amber-500"/>:<MdOutlineSpeakerNotes size={18} className="text-amber-500"/>}
                    My Notes
                    <span className="text-xs text-slate-400 bg-slate-800 px-2 py-0.5 rounded-full">{notes.length}</span>
                </div>
                <input
                    type="text"
                    className="flex-1 min-w-0 bg-slate-800 text-white placeholder-slate-500 outline-none px-3 py-1 rounded-md text-sm border border-slate-700 focus:border-amber-500 transition-colors"
                    placeholder="Search notes..."
                    value={search}
                    onChange={(e)=>setSearch(e.target.value)}
                />
                <button
                    className={`p-1.5 rounded-md cursor-pointer transition-colors ${showForm?"bg-slate-700 text-slate-200 hover:bg-slate-600":"bg-amber-500 text-slate-900 hover:bg-amber-400"}`}
                    onClick={()=>showForm?closeForm():openAddForm()}
                    title={showForm?"Close":"New note"}
                >
                    {showForm?<MdClose size={18}/>:<MdAdd size={18}/>}
                </button>
            </div>

            {/* Add / Update note */}
            {showForm&&(
            <div className="flex flex-col gap-2 p-3 border-b border-slate-700">
                <input
                    key={editId ?? "new"}
                    type="text"
                    autoFocus
                    className="w-full bg-slate-800 text-white placeholder-slate-400 outline-none px-3 py-2 rounded-md text-sm font-medium border border-slate-700 focus:border-amber-500 transition-colors"
                    placeholder="Title (optional)"
                    value={noteTitle}
                    onChange={(e)=>setNoteTitle(e.target.value)}
                    onKeyDown={(e)=>{if(e.key==="Escape")closeForm();}}
                />
                <textarea
                    rows={4}
                    className="w-full resize-none bg-slate-800 text-white placeholder-slate-400 outline-none px-3 py-2 rounded-md text-sm border border-slate-700 focus:border-amber-500 transition-colors"
                    placeholder={`Write a note... (Ctrl+Enter to ${isEditing?"update":"add"})`}
                    value={noteText}
                    onChange={(e)=>setNoteText(e.target.value)}
                    onKeyDown={(e)=>{if(e.key==="Enter"&&(e.ctrlKey||e.metaKey)){e.preventDefault();submitForm();}if(e.key==="Escape")closeForm();}}
                />
                {submitError&&<p className="text-red-400 text-xs">{submitError}</p>}
                <div className="self-end flex gap-2">
                    {isEditing&&(
                        <button
                            className="bg-slate-700 hover:bg-slate-600 text-slate-200 px-3 py-1.5 rounded-md text-sm cursor-pointer transition-colors"
                            onClick={closeForm}
                            disabled={submitting}
                        >
                            Cancel
                        </button>
                    )}
                    <button
                        className="flex items-center gap-1 bg-amber-500 hover:bg-amber-400 disabled:bg-slate-700 disabled:text-slate-500 disabled:cursor-not-allowed text-slate-900 font-medium px-3 py-1.5 rounded-md text-sm cursor-pointer transition-colors"
                        onClick={submitForm}
                        disabled={!noteText.trim()||submitting}
                    >
                        {submitting?<ImSpinner2 size={16} className="animate-spin"/>:isEditing?<MdCheck size={18}/>:<MdAdd size={18}/>}
                        {isEditing?"Update":"Add"}
                    </button>
                </div>
            </div>
            )}

            {/* Notes list */}
            <ul className="max-h-[500px] overflow-y-auto custom-overflow-track p-2 space-y-2">
                {loadError?(
                    <li className="flex flex-col items-center py-10 text-sm text-slate-400 gap-2">
                        <p className="text-red-400">{loadError}</p>
                        <button className="text-amber-400 hover:text-amber-300 cursor-pointer" onClick={loadNotes}>Retry</button>
                    </li>
                ):filteredNotes.length===0&&!loading?(
                    <li className="flex flex-col items-center justify-center py-10 text-slate-500 select-none">
                        <MdOutlineSpeakerNotes size={36} className="mb-2"/>
                        <p className="text-sm">{search.trim()?"No matching notes":"No notes yet"}</p>
                    </li>
                ):filteredNotes.map((note)=>(
                    <li key={note.id} className={`group bg-slate-800 border ${editId===note.id?"border-amber-500":"border-slate-700 hover:border-slate-600"} border-l-4 border-l-amber-500 rounded-md px-3 py-2 flex gap-2 items-start transition-colors`}>
                        <div className="flex-1 min-w-0">
                            {note.title&&<p className="text-amber-400 font-semibold text-sm wrap-break-word mb-0.5">{note.title}</p>}
                            <p className="text-slate-100 text-sm wrap-break-word whitespace-pre-wrap">{note.note}</p>
                            <p className="flex items-center gap-1 text-xs text-slate-400 mt-1">
                                <MdAccessTime size={12}/>{note.date} {note.time}
                            </p>
                            {deleteError?.id===note.id&&<p className="text-red-400 text-xs mt-1">{deleteError.message}</p>}
                        </div>
                        <div className="flex gap-1 opacity-60 group-hover:opacity-100 transition-opacity">
                            <button className={`${iconButton} text-slate-300 hover:text-amber-400 hover:bg-slate-700`} onClick={()=>startEdit(note)} title="Edit"><MdEdit size={16}/></button>
                            <button className={`${iconButton} text-slate-300 hover:text-red-400 hover:bg-red-500/20`} onClick={()=>deleteNote(note.id)} disabled={deletingId!==null} title="Delete">{deletingId===note.id?<ImSpinner2 size={16} className="animate-spin text-red-400"/>:<MdDelete size={16}/>}</button>
                        </div>
                    </li>
                ))}
            </ul>
        </div>
    )
};

export default Notes;
