export const endpoints = {
  clients: '/api/clients',
  countries: '/api/addresses/countries',
  states: '/api/addresses/states',
  addresses: '/api/addresses',
  clientAddresses: '/api/addresses/clientAddresses',
  saveAddress: '/api/addresses/saveaddress',
  saveClientAddress: '/api/addresses/saveclientaddress',


  updateClient: (id: number) => `/api/clients/${id}`,
  deleteClient: (id: number) => `/api/clients/${id}`,   
}
