import type { ChangeEvent } from 'react'

interface TicketSearchProps {
  value: string
  onChange: (value: string) => void
}

export function TicketSearch({ value, onChange }: TicketSearchProps) {
  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    onChange(event.target.value)
  }

  return (
    <div className='mb-4 flex items-center gap-2'>
      <input
        type='search'
        value={value}
        onChange={handleChange}
        placeholder='Cari tiket (judul, deskripsi)...'
        aria-label='Cari tiket'
        className='w-full max-w-xs rounded border px-3 py-1.5 text-sm'
      />
      {value.trim() !== '' && (
        <button
          type='button'
          onClick={() => onChange('')}
          className='rounded border px-3 py-1.5 text-sm'
        >
          Reset
        </button>
      )}
    </div>
  )
}