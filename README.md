# Front-end Monitoramento SDA

Sistema de monitoramento em tempo real para clientes SDA, desenvolvido em React.

## 📋 Sobre o Projeto

Aplicação web para monitoramento de disponibilidade de serviços, com interface moderna utilizando glassmorphism e animações fluidas. Permite visualizar o status de múltiplos clientes, gráficos de disponibilidade 24h e histórico de falhas.

## ✨ Funcionalidades

- **Autenticação de Usuários** - Login seguro com JWT
- **Monitoramento em Tempo Real** - Atualização automática a cada 500ms
- **Visualização por Categorias** - Filtros para Tarefas, Cartões e SDAs
- **Gráficos de Disponibilidade** - Visualização de 24 horas com área chart interativo
- **Histórico de Falhas** - Histograma por hora mostrando tendências
- **Indicador de Latência** - Medição do tempo de resposta da API
- **Notificações de Falhas** - Badge com contagem de serviços críticos
- **Painel Administrativo** - Visualização de usuários ativos (admin)
- **Background Animado** - Partículas que mudam de cor baseado na latência
- **Design Responsivo** - Otimizado para desktop e mobile

## 🚀 Como Executar

### Pré-requisitos

- Node.js 14+ 
- npm ou yarn

### Instalação

```bash
# Instalar dependências
npm install

# Executar em desenvolvimento
npm start

# Build para produção
npm run build
```

A aplicação estará disponível em [http://localhost:3000](http://localhost:3000)

## 📁 Estrutura do Projeto

```
src/
├── components/          # Componentes React
│   ├── ActiveUsers.js
│   ├── AvailabilityChart.js
│   ├── LoginForm.js
│   ├── LogoutButton.js
│   ├── ParticlesBackground.js
│   ├── StatusTable.js
│   ├── TabBar.js
│   └── TiltContainer.js
├── services/           # Serviços e API
│   └── api.js
├── utils/             # Funções utilitárias
│   └── helpers.js
├── App.js            # Componente principal
├── index.js          # Entry point
└── styles.css        # Estilos globais
```

## 🎨 Tecnologias Utilizadas

- **React 19** - Biblioteca JavaScript para interfaces
- **React Hooks** - useState, useEffect, useCallback, useMemo
- **Service Worker** - Para funcionalidade offline
- **CSS3** - Glassmorphism, animações e gradientes
- **SVG** - Gráficos vetoriais para charts

## 🔧 Configuração da API

A aplicação se conecta à API em `https://api.monitor-sda.com.br:3301/api`

Endpoints utilizados:
- `POST /login` - Autenticação
- `GET /status` - Status dos clientes
- `GET /usuariosAtivos` - Usuários ativos (admin)
- `GET /history` - Histórico de disponibilidade

## 📱 Responsividade

O projeto é totalmente responsivo com breakpoints em:
- Desktop: > 1400px
- Tablet: 769px - 1400px  
- Mobile: < 768px

## 🎯 Melhorias Recentes

- ✅ Consolidação de CSS em arquivo único
- ✅ Extração de funções utilitárias para `utils/helpers.js`
- ✅ Remoção de arquivos não utilizados
- ✅ Limpeza de código comentado
- ✅ Organização da estrutura de pastas

## 📄 Licença
MIT
