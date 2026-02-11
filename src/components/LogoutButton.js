export default function LogoutButton({ onLogout }) {
    return (
      <button onClick={onLogout} className="danger">
        Logout
      </button>
    );
  }
  