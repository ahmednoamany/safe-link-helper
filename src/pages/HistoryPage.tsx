import { Clock, MapPin, CheckCircle2, XCircle, AlertTriangle } from 'lucide-react';
import Layout from '@/components/Layout';

interface HistoryItem {
  id: string;
  type: 'sos' | 'test' | 'cancelled';
  date: string;
  time: string;
  location: string;
  duration: string;
  status: 'resolved' | 'cancelled' | 'pending';
}

const historyData: HistoryItem[] = [
  {
    id: '1',
    type: 'sos',
    date: 'Dec 20, 2023',
    time: '14:32',
    location: 'Near 124 Main St.',
    duration: '5 min 23 sec',
    status: 'resolved',
  },
  {
    id: '2',
    type: 'test',
    date: 'Dec 18, 2023',
    time: '09:15',
    location: 'Home',
    duration: '0 min 45 sec',
    status: 'resolved',
  },
  {
    id: '3',
    type: 'cancelled',
    date: 'Dec 15, 2023',
    time: '22:08',
    location: 'Downtown Area',
    duration: '0 min 12 sec',
    status: 'cancelled',
  },
  {
    id: '4',
    type: 'sos',
    date: 'Dec 10, 2023',
    time: '11:45',
    location: 'Office Building',
    duration: '8 min 15 sec',
    status: 'resolved',
  },
];

const HistoryPage = () => {
  const getStatusIcon = (status: HistoryItem['status']) => {
    switch (status) {
      case 'resolved':
        return <CheckCircle2 className="w-5 h-5 text-success" />;
      case 'cancelled':
        return <XCircle className="w-5 h-5 text-muted-foreground" />;
      case 'pending':
        return <AlertTriangle className="w-5 h-5 text-warning" />;
    }
  };

  const getTypeLabel = (type: HistoryItem['type']) => {
    switch (type) {
      case 'sos':
        return { label: 'SOS Alert', color: 'bg-sos/10 text-sos' };
      case 'test':
        return { label: 'Test Alert', color: 'bg-primary/10 text-primary' };
      case 'cancelled':
        return { label: 'Cancelled', color: 'bg-muted text-muted-foreground' };
    }
  };

  return (
    <Layout>
      <div className="page-container px-6 pt-6">
        {/* Header */}
        <div className="mb-6 fade-in">
          <h1 className="text-2xl font-bold text-foreground">Alert History</h1>
          <p className="text-muted-foreground text-sm">Your recent emergency alerts</p>
        </div>

        {/* History List */}
        <div className="space-y-3">
          {historyData.map((item, index) => {
            const typeInfo = getTypeLabel(item.type);
            return (
              <div
                key={item.id}
                className="bg-card rounded-2xl p-4 shadow-sm fade-in"
                style={{ animationDelay: `${0.1 * index}s` }}
              >
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <span className={`status-badge ${typeInfo.color}`}>
                      {typeInfo.label}
                    </span>
                    <p className="text-sm text-muted-foreground mt-2">
                      {item.date} at {item.time}
                    </p>
                  </div>
                  {getStatusIcon(item.status)}
                </div>
                <div className="flex items-center gap-4 text-sm text-muted-foreground">
                  <div className="flex items-center gap-1">
                    <MapPin className="w-4 h-4" />
                    {item.location}
                  </div>
                  <div className="flex items-center gap-1">
                    <Clock className="w-4 h-4" />
                    {item.duration}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Empty State */}
        {historyData.length === 0 && (
          <div className="text-center py-12 fade-in">
            <div className="w-20 h-20 bg-secondary rounded-full flex items-center justify-center mx-auto mb-4">
              <Clock className="w-10 h-10 text-muted-foreground" />
            </div>
            <h2 className="text-lg font-semibold text-foreground mb-2">No history yet</h2>
            <p className="text-muted-foreground">Your emergency alerts will appear here</p>
          </div>
        )}
      </div>
    </Layout>
  );
};

export default HistoryPage;
