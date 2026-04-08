"use client";

interface Client {
  id: string;
  name: string;
}

interface ClientTabsProps {
  clients: Client[];
  activeId: string;
  onSelect: (id: string) => void;
}

export default function ClientTabs({ clients, activeId, onSelect }: ClientTabsProps) {
  if (clients.length === 0) {
    return (
      <p className="text-gray-500 text-sm italic">No clients configured yet.</p>
    );
  }

  return (
    <div className="border-b border-gray-200">
      <nav className="flex gap-0 overflow-x-auto" aria-label="Client tabs">
        {clients.map((client) => {
          const isActive = client.id === activeId;
          return (
            <button
              key={client.id}
              onClick={() => onSelect(client.id)}
              className={`
                px-5 py-3 text-sm font-medium whitespace-nowrap transition-colors
                border-b-2
                ${isActive
                  ? "border-blue-600 text-blue-600 bg-blue-50/50"
                  : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
                }
              `}
            >
              {client.name}
            </button>
          );
        })}
      </nav>
    </div>
  );
}
