import { api } from '../lib/api'
import { endpoints } from '../lib/endpoints'
import type { Client, CreateClientPayload, UpdateClientPayload } from '../types/api'
import { ClientAndAddressDto } from '../types/client'

export async function getClients(): Promise<Client[]> {
  const { data } = await api.get<Client[]>(endpoints.clients)
  return data
}

export async function createClient(payload: CreateClientPayload): Promise<Client> {
  const { data } = await api.post<Client>(endpoints.clients, payload)
  return data
}

export async function updateClient(id: number, payload: UpdateClientPayload): Promise<Client> {
  const { data } = await api.put<Client>(endpoints.updateClient(id), payload)
  return data
}

export async function deleteClient(id: number): Promise<void> {
  await api.delete(endpoints.deleteClient(id))
}




export async function updateClientFull(dto: ClientAndAddressDto) {
  const { data } = await api.put('/api/clients/updateclient', dto)
  return data
}

export async function getClientFull(id: number): Promise<ClientAndAddressDto> {
  const { data } = await api.get<ClientAndAddressDto>(`/api/clients/${id}`);
  return data
}
