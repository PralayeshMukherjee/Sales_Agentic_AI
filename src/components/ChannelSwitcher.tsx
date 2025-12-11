import { Smartphone, Globe, MessageCircle, Send, Monitor, Mic } from 'lucide-react';

interface ChannelSwitcherProps {
  currentChannel: string;
  onChannelChange: (channel: string) => void;
}

export function ChannelSwitcher({ currentChannel, onChannelChange }: ChannelSwitcherProps) {
  const channels = [
    { id: 'web', name: 'Web', icon: Globe, color: 'blue' },
    { id: 'mobile', name: 'Mobile', icon: Smartphone, color: 'green' },
    { id: 'whatsapp', name: 'WhatsApp', icon: MessageCircle, color: 'emerald' },
    { id: 'telegram', name: 'Telegram', icon: Send, color: 'cyan' },
    { id: 'kiosk', name: 'Kiosk', icon: Monitor, color: 'orange' },
    { id: 'voice', name: 'Voice', icon: Mic, color: 'purple' }
  ];

  return (
    <div className="bg-white rounded-lg shadow-lg p-4">
      <h3 className="text-lg font-semibold mb-4 text-gray-800">Switch Channel</h3>
      <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
        {channels.map((channel) => {
          const Icon = channel.icon;
          const isActive = currentChannel === channel.id;

          return (
            <button
              key={channel.id}
              onClick={() => onChannelChange(channel.id)}
              className={`flex flex-col items-center justify-center p-4 rounded-lg border-2 transition-all ${
                isActive
                  ? `border-${channel.color}-500 bg-${channel.color}-50`
                  : 'border-gray-200 hover:border-gray-300 bg-white'
              }`}
            >
              <Icon
                className={`w-8 h-8 mb-2 ${
                  isActive ? `text-${channel.color}-600` : 'text-gray-600'
                }`}
              />
              <span
                className={`text-sm font-medium ${
                  isActive ? `text-${channel.color}-700` : 'text-gray-700'
                }`}
              >
                {channel.name}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
