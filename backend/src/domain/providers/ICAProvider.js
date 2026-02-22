export class ICAProvider {
  async fetchCustomerData(cc) {
    // Simular llamada a API
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({
          totalDebt: Math.random() * 50000,
          creditScore: Math.floor(Math.random() * 900) + 300,
          accountAge: Math.floor(Math.random() * 20),
        });
      }, 1000);
    });
  }
}
