import { useMemo, useState } from 'react'
import type { Country, State } from '../types/api'

export type AddressFormItem = {
  tempId: string          
  id?: number | null    
  countryId: number | string
  stateId: number | string
  description: string
}

type Props = {
  countries: Country[]
  states: State[]
  value: AddressFormItem[]
  onChange: (next: AddressFormItem[]) => void
}

function uid() {
  return Math.random().toString(16).slice(2) + Date.now().toString(16)
}

export default function AddressDropdown({ countries, states, value, onChange }: Props) {
  const [open, setOpen] = useState(true)

  const count = value.length

  const addAddress = () => {
    onChange([
      ...value,
      { tempId: uid(), countryId: '', stateId: '', description: '' },
    ])
    setOpen(true)
  }

  const removeAddress = (tempId: string) => {
    onChange(value.filter(x => x.tempId !== tempId))
  }

  const update = (tempId: string, patch: Partial<AddressFormItem>) => {
    onChange(value.map(x => (x.tempId === tempId ? { ...x, ...patch } : x)))
  }

  const headerText = useMemo(() => {
    if (count === 0) return 'Sin direcciones (opcional)'
    if (count === 1) return '1 dirección agregada'
    return `${count} direcciones agregadas`
  }, [count])

  return (
    <div className="dropdown">
      <div className="dropdownHeader dropdownStickyHeader" onClick={() => setOpen(o => !o)}>
        <div className="left">
          <div className="iconCircle" aria-hidden="true">🏠</div>
          <div>
            <div style={{ fontWeight: 700 }}>Direcciones</div>
            <div className="small">{headerText}</div>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <button
            type="button"
            className="btn primary"
            onClick={(e) => {
              e.stopPropagation()
              addAddress()
            }}
            title="Agregar dirección"
          >
            ＋ Agregar
          </button>
          <span className="pill">{open ? 'Abierto' : 'Cerrado'}</span>
        </div>
      </div>

      {open ? (
        <div className="dropdownBody dropdownScrollableBody">
          {value.length === 0 ? (
            <div className="muted" style={{ fontSize: 13 }}>
              Puedes agregar una o varias direcciones usando el botón <b>＋ Agregar</b>.
            </div>
          ) : null}

          {value.map((item, idx) => {
            const availableStates = states.filter(s => s.countryId === Number(item.countryId || 0))
            return (
              <div className="addressItem" key={item.tempId}>
                <div className="rowBetween" style={{ marginBottom: 10 }}>
                  <div style={{ fontWeight: 700 }}>Dirección #{idx + 1}</div>
                  <button
                    type="button"
                    className="btn danger"
                    onClick={() => removeAddress(item.tempId)}
                    title="Eliminar esta dirección"
                  >
                    🗑️ Quitar
                  </button>
                </div>

                <div className="inputRow">
                  <div className="field">
                    <label>País</label>
                    <select
                      value={item.countryId}
                      onChange={(e) => {
                        const nextCountry = e.target.value ? Number(e.target.value) : ''
                        // Reset estado cuando cambias país
                        update(item.tempId, { countryId: nextCountry, stateId: '' })
                      }}
                    >
                      <option value="">Seleccione…</option>
                      {countries.map(c => (
                        <option key={c.id} value={c.id}>{c.name}</option>
                      ))}
                    </select>
                  </div>

                  <div className="field">
                    <label>Estado/Provincia</label>
                    <select
                      value={item.stateId}
                      onChange={(e) => update(item.tempId, { stateId: e.target.value ? Number(e.target.value) : '' })}
                      disabled={!item.countryId}
                      title={!item.countryId ? 'Primero selecciona un país' : undefined}
                    >
                      <option value="">{item.countryId ? 'Seleccione…' : 'Seleccione país primero'}</option>
                      {availableStates.map(s => (
                        <option key={s.id} value={s.id}>{s.name}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="field" style={{ marginTop: 10 }}>
                  <label>Descripción (calle, número, sector…)</label>
                  <textarea
                    value={item.description}
                    onChange={(e) => update(item.tempId, { description: e.target.value })}
                    placeholder="Ej: Calle Duarte #25, Sector Centro"
                  />
                </div>

                {item.countryId && availableStates.length === 0 ? (
                  <div className="error" style={{ marginTop: 10 }}>
                    No hay estados/provincias para este país en el endpoint de states.
                  </div>
                ) : null}
              </div>
            )
          })}
        </div>
      ) : null}
    </div>
  )
}
