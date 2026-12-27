# AXION IA — Laboratório Docker Linux Real (Opcional)

Além das **Máquinas Virtuais Python WebAssembly (Pyodide)** e das **6 VMs Linux/GPU** que rodam diretamente no navegador, este diretório fornece um ambiente **Linux Debian + Python 3.12 + NumPy + SciPy + Pytest** em container Docker real para validar todos os 12 laboratórios do curso na sua máquina local.

## Como executar

```bash
# Construir a VM e rodar toda a suíte de validação (12 semanas):
docker compose up --build

# Abrir terminal interativo dentro da VM Linux:
docker compose run --rm axion-ml-vm bash
```
