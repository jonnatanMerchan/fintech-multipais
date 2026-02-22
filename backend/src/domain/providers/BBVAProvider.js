export class BBVAProvider {
  async fetchCustomerData(dni) {
    // Simular llamada a API
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({
          accountStatus: 'ACTIVE',
          monthlyAverage: Math.random() * 5000 + 1000,
          accountAge: Math.floor(Math.random() * 30),
        });
      }, 1000);
    });
  }
}
