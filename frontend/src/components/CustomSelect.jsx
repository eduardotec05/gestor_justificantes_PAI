import React, { useState, useRef, useEffect } from 'react';
import { ChevronDown, Search, Check } from 'lucide-react';

export default function CustomSelect({
  options = [],
  value = '',
  onChange,
  placeholder = 'Selecciona una opción',
  icon: Icon,
  label,
  required = false,
  error,
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const containerRef = useRef(null);
  const searchInputRef = useRef(null);

  // Normalizar opciones a { value, label }
  const normalizedOptions = options.map((opt) =>
    typeof opt === 'string' ? { value: opt, label: opt } : opt
  );

  // Filtrar según término de búsqueda
  const filteredOptions = normalizedOptions.filter((opt) =>
    opt.label.toLowerCase().includes(searchTerm.toLowerCase().trim())
  );

  const selectedOption = normalizedOptions.find((opt) => opt.value === value);

  // Cerrar al hacer click fuera
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  // Foco al input de búsqueda al abrir
  useEffect(() => {
    if (isOpen && searchInputRef.current) {
      setTimeout(() => {
        searchInputRef.current?.focus();
      }, 50);
    } else {
      setSearchTerm('');
    }
  }, [isOpen]);

  const handleSelect = (val) => {
    if (onChange) {
      onChange(val);
    }
    setIsOpen(false);
  };

  return (
    <div className="space-y-1.5 relative" ref={containerRef}>
      {label && (
        <label className="text-sm font-bold block ml-1" style={{ color: 'var(--rose-900)' }}>
          {label} {required && <span className="text-[var(--rose-700)]">*</span>}
        </label>
      )}

      {/* Botón trigger */}
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        className="w-full pl-11 pr-10 py-3.5 rounded-xl border-2 outline-none transition-all duration-200 text-left relative flex items-center justify-between cursor-pointer"
        style={{
          backgroundColor: isOpen ? '#FFFFFF' : 'rgba(223, 217, 216, 0.4)',
          borderColor: isOpen ? 'var(--rose-400)' : error ? '#EF4444' : 'transparent',
          color: selectedOption ? 'var(--rose-900)' : '#94A3B8',
        }}
      >
        {/* Icono izquierdo */}
        {Icon && (
          <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
            <Icon
              size={18}
              style={{ color: 'var(--rose-700)' }}
              className={`transition-opacity ${isOpen || selectedOption ? 'opacity-100' : 'opacity-70'}`}
            />
          </div>
        )}

        {/* Texto de opción o placeholder */}
        <span className={`block truncate text-sm font-medium ${selectedOption ? 'text-gray-900' : 'text-gray-400'}`}>
          {selectedOption ? selectedOption.label : placeholder}
        </span>

        {/* Chevron indicador */}
        <div className="absolute inset-y-0 right-0 pr-3.5 flex items-center pointer-events-none">
          <ChevronDown
            size={18}
            className={`transition-transform duration-200 text-gray-500 ${isOpen ? 'rotate-180 text-[var(--rose-700)]' : ''}`}
          />
        </div>
      </button>

      {/* Menú desplegable */}
      {isOpen && (
        <div
          role="listbox"
          className="absolute z-50 left-0 right-0 mt-1.5 bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden animate-fade-in-up"
          style={{ boxShadow: '0 12px 30px -10px rgba(30, 41, 59, 0.15)' }}
        >
          {/* Barra de búsqueda interna */}
          <div className="p-2 border-b border-gray-100 bg-gray-50/50">
            <div className="relative">
              <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                ref={searchInputRef}
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Buscar carrera..."
                className="w-full pl-8 pr-3 py-2 text-xs sm:text-sm bg-white rounded-lg border border-gray-200 focus:outline-none focus:border-[var(--rose-400)] text-gray-800 placeholder-gray-400 transition-colors"
                onClick={(e) => e.stopPropagation()}
              />
            </div>
          </div>

          {/* Lista de opciones scrollable */}
          <div className="max-h-56 overflow-y-auto py-1 scrollbar-thin">
            {filteredOptions.length > 0 ? (
              filteredOptions.map((opt) => {
                const isSelected = opt.value === value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    onClick={() => handleSelect(opt.value)}
                    className={`w-full text-left px-4 py-2.5 text-xs sm:text-sm flex items-center justify-between transition-colors cursor-pointer min-h-[42px] ${
                      isSelected
                        ? 'bg-orange-50/80 text-[var(--rose-700)] font-bold'
                        : 'text-gray-700 hover:bg-orange-50/60 hover:text-[var(--rose-700)]'
                    }`}
                  >
                    <span className="truncate pr-2">{opt.label}</span>
                    {isSelected && <Check size={16} className="text-[var(--rose-700)] shrink-0" />}
                  </button>
                );
              })
            ) : (
              <div className="px-4 py-6 text-center text-xs text-gray-400">
                No se encontraron resultados para &ldquo;{searchTerm}&rdquo;
              </div>
            )}
          </div>
        </div>
      )}

      {error && <p className="text-xs text-red-600 font-semibold ml-1">{error}</p>}
    </div>
  );
}
