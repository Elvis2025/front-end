import { api } from '../lib/api'
import { endpoints } from '../lib/endpoints'
import type { Address, Country, State, CreateAddressPayload, SaveClientAddressPayload, ClientAddressView } from '../types/api'

export async function getCountries(): Promise<Country[]> {
  const { data } = await api.get<Country[]>(endpoints.countries)
  return data
}

export async function getStates(): Promise<State[]> {
  const { data } = await api.get<State[]>(endpoints.states)
  return data
}

export async function getAddresses(): Promise<Address[]> {
  const { data } = await api.get<Address[]>(endpoints.addresses)
  return data
}

export async function getClientAddresses(): Promise<ClientAddressView[]> {
  const { data } = await api.get<ClientAddressView[]>(endpoints.clientAddresses)
  return data
}


export async function saveAddressBatch(payload: CreateAddressPayload[]): Promise<Address[]> {
  const { data } = await api.post<Address[]>(endpoints.saveAddress, payload)
  return data
}


export async function saveClientAddressBatch(payload: SaveClientAddressPayload[]): Promise<any[]> {
  const { data } = await api.post<any[]>(endpoints.saveClientAddress, payload)
  return data
}
