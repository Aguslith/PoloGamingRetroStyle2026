
import React, { useState } from 'react';
import { RetroButton } from './RetroButton';

interface CreationModalProps {
  type: 'news' | 'event';
  onClose: () => void;
  onSave: (data: any) => void;
}

// Fixed TypeScript issues by defining a unified interface for the form state.
// This avoids union discrimination errors when updating fields using the spread operator.
interface FormState {
  title?: string;
  tag?: string;
  content?: string;
  name?: string;
  status?: 'PRONTO' | 'VIVO' | 'OFF';
  location?: string;
  date?: string;
}

export const CreationModal: React.FC<CreationModalProps> = ({ type, onClose, onSave }) => {
  // Initializing state with a flat interface ensures that all potential fields are handleable
  // without TypeScript complaining about properties being 'undefined' in some union members.
  const [formData, setFormData] = useState<FormState>(
    type === 'news' 
      ? { title: '', tag: 'NOTICIA', content: '' } 
      : { name: '', status: 'PRONTO', location: '', date: '' }
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Explicit validation before saving
    if (type === 'news') {
      if (!formData.title?.trim() || !formData.content?.trim()) {
        alert('DEBUG: Título y contenido son obligatorios para los logs.');
        return;
      }
    } else {
      if (!formData.name?.trim() || !formData.location?.trim() || !formData.date?.trim()) {
        alert('DEBUG: Nombre, ubicación y fecha son obligatorios para las quests.');
        return;
      }
    }

    onSave({ ...formData, id: Date.now().toString() });
  };

  return (
    <div className="fixed inset-0 z-[3000] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
      <div className="w-full max-w-md bg-zinc-900 border-4 border-white p-6 shadow-[8px_8px_0_rgba(242,29,143,1)]">
        <h2 className="pixel-text pixel-shadow-sm text-sm mb-6 text-[#F21D8F]">
          NUEVO {type === 'news' ? 'LOG DE NOTICIA' : 'QUEST EVENTO'}
        </h2>
        
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          {type === 'news' ? (
            <>
              <input 
                placeholder="TÍTULO DE LA NOTICIA"
                className="bg-black border-2 border-zinc-700 p-3 text-white font-mono text-sm outline-none focus:border-[#F21D8F]"
                value={formData.title || ''}
                onChange={e => setFormData({...formData, title: e.target.value})}
              />
              <select 
                className="bg-black border-2 border-zinc-700 p-3 text-white font-mono text-sm outline-none"
                value={formData.tag || 'NOTICIA'}
                onChange={e => setFormData({...formData, tag: e.target.value})}
              >
                <option value="NOTICIA">NOTICIA</option>
                <option value="RUMOR">RUMOR</option>
                <option value="RESEÑA">RESEÑA</option>
              </select>
              <textarea 
                placeholder="CONTENIDO DEL POST..."
                rows={4}
                className="bg-black border-2 border-zinc-700 p-3 text-white font-mono text-sm outline-none focus:border-[#F21D8F]"
                value={formData.content || ''}
                onChange={e => setFormData({...formData, content: e.target.value})}
              />
            </>
          ) : (
            <>
              <input 
                placeholder="NOMBRE DEL EVENTO"
                className="bg-black border-2 border-zinc-700 p-3 text-white font-mono text-sm outline-none focus:border-[#F21D8F]"
                value={formData.name || ''}
                onChange={e => setFormData({...formData, name: e.target.value})}
              />
              <input 
                placeholder="UBICACIÓN / LINK"
                className="bg-black border-2 border-zinc-700 p-3 text-white font-mono text-sm outline-none focus:border-[#F21D8F]"
                value={formData.location || ''}
                onChange={e => setFormData({...formData, location: e.target.value})}
              />
              <input 
                placeholder="FECHA (EJ: 24 MAY)"
                className="bg-black border-2 border-zinc-700 p-3 text-white font-mono text-sm outline-none focus:border-[#F21D8F]"
                value={formData.date || ''}
                onChange={e => setFormData({...formData, date: e.target.value})}
              />
              <select 
                className="bg-black border-2 border-zinc-700 p-3 text-white font-mono text-sm outline-none"
                value={formData.status || 'PRONTO'}
                onChange={e => setFormData({...formData, status: e.target.value as any})}
              >
                <option value="PRONTO">PRÓXIMAMENTE</option>
                <option value="VIVO">EN VIVO</option>
                <option value="OFF">FINALIZADO</option>
              </select>
            </>
          )}

          <div className="flex gap-4 mt-4">
            <RetroButton onClick={onClose} variant="secondary" className="flex-1">CANCELAR</RetroButton>
            <RetroButton variant="primary" className="flex-1">GUARDAR</RetroButton>
          </div>
        </form>
      </div>
    </div>
  );
};
