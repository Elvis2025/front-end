import { useEffect, useMemo, useState } from 'react'
import Modal from '../components/Modal'
import AddressDropdown, { AddressFormItem } from '../components/AddressDropdown'
import type { Client, Country, State, ClientAddressView, CreateClientPayload, CreateAddressPayload } from '../types/api'
import { getErrorMessage } from '../lib/api'
import { getClients, createClient, deleteClient,updateClientFull, getClientFull} from '../services/clients.service'
import { getCountries, getStates, getClientAddresses, saveAddressBatch, saveClientAddressBatch } from '../services/addresses.service'
type Mode = 'create' | 'edit'

function fullName(c: Client) {
  return [c.firstName, c.secondName, c.firstLastName, c.secondLastName].filter(Boolean).join(' ')
}

function makeEmptyAddress(): AddressFormItem[] {
  return []
}

export default function ClientsPage() {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)

  const [clients, setClients] = useState<Client[]>([])
  const [countries, setCountries] = useState<Country[]>([])
  const [states, setStates] = useState<State[]>([])
  const [clientAddresses, setClientAddresses] = useState<ClientAddressView[]>([])

  // modal/form state
  const [open, setOpen] = useState(false)
  const [mode, setMode] = useState<Mode>('create')
  const [editingId, setEditingId] = useState<number | null>(null)

  const [firstName, setFirstName] = useState('')
  const [secondName, setSecondName] = useState('')
  const [firstLastName, setFirstLastName] = useState('')
  const [secondLastName, setSecondLastName] = useState('')
  const [addresses, setAddresses] = useState<AddressFormItem[]>(makeEmptyAddress())

  const selectedClient = useMemo(() => clients.find(c => c.id === editingId) ?? null, [clients, editingId])

  const addressesForSelectedClient = useMemo(() => {
    if (!selectedClient) return []
    return clientAddresses.filter(x => x.clientId === selectedClient.id)
  }, [clientAddresses, selectedClient])

  async function loadAll() {
    setLoading(true)
    setError(null)
    setSuccess(null)
    try {
      const [cList, ctry, st, ca] = await Promise.all([
        getClients(),
        getCountries(),
        getStates(),
        getClientAddresses(),
      ])
      setClients(cList)
      setCountries(ctry)
      setStates(st)
      setClientAddresses(ca)
    } catch (e) {
      setError(getErrorMessage(e))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadAll()
  }, [])

  const openCreate = () => {
    setMode('create')
    setEditingId(null)
    setFirstName('')
    setSecondName('')
    setFirstLastName('')
    setSecondLastName('')
    setAddresses(makeEmptyAddress())
    setOpen(true)
  }

  const openEdit = async (c: Client) => {
  setMode('edit')
  setEditingId(c.id)

      const resp = await getClientFull(c.id)

    const dto = Array.isArray(resp) ? resp[0] : resp

  setFirstName(dto.client.firstName ?? '')
  setSecondName(dto.client.secondName ?? '')
  setFirstLastName(dto.client.firstLastName ?? '')
  setSecondLastName(dto.client.secondLastName ?? '')

  setAddresses(
      (dto.address ?? []).map((a: any) => ({
        tempId: `addr-${a.id}`,
        id: a.id ?? null,
        countryId: a.countryId ?? '',
        stateId: a.stateId ?? '',
        description: a.description ?? '', 
      }))
  )

  setOpen(true)
}

  const validate = () => {
    if (!firstName.trim()) return 'El nombre (firstName) es obligatorio.'
    if (!firstLastName.trim()) return 'El apellido (firstLastName) es obligatorio.'

    for (const [i, a] of addresses.entries()) {
      if (!a.countryId) return `Dirección #${i + 1}: país es obligatorio.`
      if (!a.stateId) return `Dirección #${i + 1}: estado/provincia es obligatorio.`
      if (!a.description.trim()) return `Dirección #${i + 1}: descripción es obligatoria.`
    }
    return null
  }

  async function handleSave() {
  const v = validate()
  if (v) {
    setError(v)
    setSuccess(null)
    return
  }

  setLoading(true)
  setError(null)
  setSuccess(null)

  try {
    if (mode === 'create') {
      // CREATE (igual que antes)
      const payload: CreateClientPayload = {
        firstName: firstName.trim(),
        secondName: secondName.trim() || null,
        firstLastName: firstLastName.trim(),
        secondLastName: secondLastName.trim() || null,
      }

      const client = await createClient(payload)

      if (addresses.length > 0) {
        const addrPayload: CreateAddressPayload[] = addresses.map(a => ({
          countryId: Number(a.countryId),
          stateId: Number(a.stateId),
          description: a.description.trim(),
        }))

        const savedAddresses = await saveAddressBatch(addrPayload)

        const linkPayload = savedAddresses.map(a => ({
          clientId: client.id,
          addressId: a.id,
        }))

        await saveClientAddressBatch(linkPayload)
      }

      setOpen(false)
      setSuccess('Cliente creado correctamente.')
      await loadAll()
      return
    }

    if (!editingId) throw new Error('No hay cliente seleccionado para editar')

    const clientDto = {
      id: editingId,
      firstName: firstName.trim(),
      secondName: secondName.trim() || null,
      firstLastName: firstLastName.trim(),
      secondLastName: secondLastName.trim() || null,
    }

    const addressDto = addresses.map(a => ({
      id: a.id ?? null, 
      stateId: Number(a.stateId),
      countryId: Number(a.countryId),
      description: a.description.trim(),
      stateName: '',
      countryName: ''
    }))

    const clientAddressDto = addressDto.map(a => ({
      id: null,
      clientId: editingId,
      addressId: a.id, 
    }))

    const dto = {
      client: clientDto,
      address: addressDto,
      clientAddress: clientAddressDto,
    }

    await updateClientFull(dto)

    setOpen(false)
    setSuccess('Cliente actualizado correctamente.')
    await loadAll()
  } catch (e) {
    setError(getErrorMessage(e))
  } finally {
    setLoading(false)
  }
}

  async function handleDelete(c: Client) {
    if (!confirm(`¿Eliminar el cliente "${fullName(c)}"?`)) return
    setLoading(true)
    setError(null)
    setSuccess(null)
    try {
      await deleteClient(c.id)
      setSuccess('Cliente eliminado.')
      await loadAll()
    } catch (e) {
      setError(getErrorMessage(e))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="grid">
      <div className="card">
        <div className="cardHeader">
          <div>
            <h2>Clientes</h2>
          </div>
          <div style={{ display: 'flex', gap: 10 }}>
            <button className="btn" onClick={loadAll} disabled={loading} title="Refrescar">
              ↻ Refrescar
            </button>
            <button className="btn primary" onClick={openCreate} disabled={loading}>
              ＋ Nuevo cliente
            </button>
          </div>
        </div>

        <div className="cardBody">
          {error ? <div className="error" style={{ marginBottom: 12 }}>{error}</div> : null}
          {success ? <div className="success" style={{ marginBottom: 12 }}>{success}</div> : null}

          {loading ? <div className="muted">Cargando…</div> : null}

          <table className="table" style={{ marginTop: 8 }}>
            <thead>
              <tr>
                <th style={{ width: 70 }}>ID</th>
                <th>Nombre</th>
                <th style={{ width: 240 }}>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {clients.map(c => (
                <tr key={c.id}>
                  <td>{c.id}</td>
                  <td>
                    <div style={{ fontWeight: 700 }}>{fullName(c)}</div>
                    <div className="small">
                      Direcciones: {clientAddresses.filter(x => x.clientId === c.id).length}
                    </div>
                  </td>
                  <td>
                    <div className="clientActions">
                      <div className="clientActionsRow">
                        <button
                          className="btn"
                          onClick={() => openEdit(c)}
                        >
                          ✎ Editar
                        </button>

                        <button
                          className="btn danger"
                          onClick={() => handleDelete(c)}
                        >
                          🗑️ Eliminar
                        </button>
                      </div>

                      <button
                        className="btn primary clientViewBtn"
                        onClick={() => setEditingId(c.id)}
                        title="Ver direcciones"
                      >
                        <span className="clientViewContent">
                          👁️ <span>Ver</span>
                        </span>
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {clients.length === 0 ? (
                <tr>
                  <td colSpan={3} className="muted">No hay clientes.</td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
      </div>

      <div className="card">
        <div className="cardHeader">
          <div>
            <h2>Direcciones del cliente</h2>
            <p>{selectedClient ? fullName(selectedClient) : 'Selecciona un cliente (botón “Ver”).'}</p>
          </div>
          {selectedClient ? (
            <span className="pill">Cliente #{selectedClient.id}</span>
          ) : (
            <span className="pill">Sin selección</span>
          )}
        </div>
        <div className="cardBody">
          {!selectedClient ? (
            <div className="muted" style={{ fontSize: 13 }}>
              Selecciona un cliente para ver sus direcciones asociadas.
            </div>
          ) : null}

          {selectedClient ? (
            <>
              {addressesForSelectedClient.length === 0 ? (
                <div className="muted" style={{ fontSize: 13 }}>
                  Este cliente aún no tiene direcciones asociadas.
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {addressesForSelectedClient.map(a => (
                        <div key={a.id} className="addressItem">
                          <div style={{ fontWeight: 700 }}>
                            {a.description}
                          </div>
                          <div className="small">
                            {a.stateName} • {a.countryName}
                          </div>
                        </div>
                      ))}
                </div>
              )}
            </>
          ) : null}
        </div>
      </div>

      <Modal
        open={open}
        title={mode === 'create' ? 'Nuevo cliente' : `Editar cliente #${editingId ?? ''}`}
        onClose={() => setOpen(false)}
        footer={
          <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
            <button className="btn" onClick={() => setOpen(false)} disabled={loading}>Cancelar</button>
            <button className="btn primary" onClick={handleSave} disabled={loading}>
              {loading ? 'Guardando…' : 'Guardar'}
            </button>
          </div>
        }
      >
        <div className="inputRow">
          <div className="field">
            <label>Primer nombre *</label>
            <input value={firstName} onChange={(e) => setFirstName(e.target.value)} placeholder="Ej: Elvis" />
          </div>
          <div className="field">
            <label>Segundo nombre</label>
            <input value={secondName} onChange={(e) => setSecondName(e.target.value)} placeholder="Ej: Jesús" />
          </div>
          <div className="field">
            <label>Primer apellido *</label>
            <input value={firstLastName} onChange={(e) => setFirstLastName(e.target.value)} placeholder="Ej: Hernández" />
          </div>
          <div className="field">
            <label>Segundo apellido</label>
            <input value={secondLastName} onChange={(e) => setSecondLastName(e.target.value)} placeholder="Ej: Suárez" />
          </div>
        </div>

        <div className="hr" />

       <div className="modalScrollableSection">
        <AddressDropdown
          countries={countries}
          states={states}
          value={addresses}
          onChange={setAddresses}
        />
      </div>

        <div className="small" style={{ marginTop: 12 }}>
          Flujo de guardado: 1) crea/actualiza cliente → 2) guarda direcciones (batch) → 3) guarda relaciones cliente-dirección (batch).
        </div>
      </Modal>
    </div>
  )
}
