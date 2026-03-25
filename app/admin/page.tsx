import { connectToDatabase } from "@/lib/mongodb";
import Visitor from "@/models/Visitor";
import Waitlist from "@/models/Waitlist";
import Collaborator from "@/models/Collaborator";
import { Clock, Users, Activity, Mail, HeartHandshake } from "lucide-react";

export const dynamic = "force-dynamic";

interface VisitorData {
  _id: { toString: () => string };
  visitorId: string;
  userAgent: string;
  totalTimeSpent: number;
  visitCount: number;
  lastVisit: Date | string;
}

interface WaitlistData {
  _id: { toString: () => string };
  email: string;
  interests: string[];
  createdAt: Date | string;
}

interface CollaboratorData {
  _id: { toString: () => string };
  name: string;
  email: string;
  area: string;
  role: string;
  project: string;
  message: string;
  createdAt: Date | string;
}

function formatTime(seconds: number) {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return m > 0 ? `${m}m ${s}s` : `${s}s`;
}

export default async function AdminDashboard() {
  await connectToDatabase();

  const [visitors, waitlistUsers, collaborators] = await Promise.all([
    Visitor.find().sort({ lastVisit: -1 }).lean(),
    Waitlist.find().sort({ createdAt: -1 }).lean(),
    Collaborator.find().sort({ createdAt: -1 }).lean(),
  ]);

  const totalTimeSpent = visitors.reduce((acc: number, curr: VisitorData) => acc + (curr.totalTimeSpent || 0), 0);
  const totalVisits = visitors.reduce((acc: number, curr: VisitorData) => acc + (curr.visitCount || 0), 0);

  return (
    <div className="min-h-screen bg-[#050505] text-white p-8 font-sans pb-24">
      <div className="max-w-7xl mx-auto space-y-12">

        <div>
          <h1 className="text-4xl font-bold bg-gradient-to-r from-purple-400 via-blue-400 to-teal-400 bg-clip-text text-transparent">
            Command Center
          </h1>
          <p className="text-gray-400 mt-2">Real-time overview of your ecosystem.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="p-6 rounded-2xl bg-white/5 border border-white/10">
            <div className="flex items-center gap-4 mb-2">
              <div className="p-3 bg-green-500/10 rounded-xl text-green-400"><Mail size={20} /></div>
              <h3 className="text-gray-400 font-medium">Total Waitlist</h3>
            </div>
            <p className="text-3xl font-bold">{waitlistUsers.length}</p>
          </div>

          <div className="p-6 rounded-2xl bg-white/5 border border-white/10">
            <div className="flex items-center gap-4 mb-2">
              <div className="p-3 bg-pink-500/10 rounded-xl text-pink-400"><HeartHandshake size={20} /></div>
              <h3 className="text-gray-400 font-medium">Volunteers</h3>
            </div>
            <p className="text-3xl font-bold">{collaborators.length}</p>
          </div>

          <div className="p-6 rounded-2xl bg-white/5 border border-white/10">
            <div className="flex items-center gap-4 mb-2">
              <div className="p-3 bg-purple-500/10 rounded-xl text-purple-400"><Users size={20} /></div>
              <h3 className="text-gray-400 font-medium">Unique Devices</h3>
            </div>
            <p className="text-3xl font-bold">{visitors.length}</p>
          </div>

          <div className="p-6 rounded-2xl bg-white/5 border border-white/10">
            <div className="flex items-center gap-4 mb-2">
              <div className="p-3 bg-teal-500/10 rounded-xl text-teal-400"><Clock size={20} /></div>
              <h3 className="text-gray-400 font-medium">Total Time Spent</h3>
            </div>
            <p className="text-3xl font-bold">{formatTime(totalTimeSpent)}</p>
          </div>
        </div>

        <div>
          <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
            <Mail className="text-green-400" /> Waitlist Signups
          </h2>
          <div className="bg-white/5 border border-white/10 rounded-2xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-white/5 border-b border-white/10 text-sm text-gray-400">
                    <th className="p-4 font-medium">Email</th>
                    <th className="p-4 font-medium">Interests</th>
                    <th className="p-4 font-medium text-right">Joined Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5 text-sm">
                  {waitlistUsers.map((user: WaitlistData) => (
                    <tr key={user._id.toString()} className="hover:bg-white/5 transition-colors">
                      <td className="p-4 font-medium text-white">{user.email}</td>
                      <td className="p-4">
                        <div className="flex gap-2">
                          {user.interests.length > 0 ? user.interests.map(i => (
                            <span key={i} className="px-2 py-1 bg-white/10 rounded-md text-xs text-gray-300 capitalize">{i}</span>
                          )) : <span className="text-gray-500 italic">None</span>}
                        </div>
                      </td>
                      <td className="p-4 text-right text-gray-400">
                        {new Date(user.createdAt).toLocaleDateString()}
                      </td>
                    </tr>
                  ))}
                  {waitlistUsers.length === 0 && (
                    <tr><td colSpan={3} className="p-6 text-center text-gray-500">No waitlist signups yet.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <div>
          <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
            <HeartHandshake className="text-pink-400" /> Volunteers & Builders
          </h2>
          <div className="bg-white/5 border border-white/10 rounded-2xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[900px]">
                <thead>
                  <tr className="bg-white/5 border-b border-white/10 text-sm text-gray-400">
                    <th className="p-4 font-medium">Name</th>
                    <th className="p-4 font-medium">Contact</th>
                    <th className="p-4 font-medium">Team Area</th>
                    <th className="p-4 font-medium">Specific Role</th>
                    <th className="p-4 font-medium">Target Project</th>
                    <th className="p-4 font-medium">Message</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5 text-sm">
                  {collaborators.map((collab: CollaboratorData) => (
                    <tr key={collab._id.toString()} className="hover:bg-white/5 transition-colors">
                      <td className="p-4 font-medium text-white whitespace-nowrap">{collab.name}</td>
                      <td className="p-4 text-gray-300">{collab.email}</td>
                      <td className="p-4">
                        <span className={`px-2.5 py-1 rounded-full text-xs font-medium border ${collab.area?.includes('Tech') ? 'bg-blue-500/10 text-blue-400 border-blue-500/20' :
                            collab.area?.includes('Health') ? 'bg-teal-500/10 text-teal-400 border-teal-500/20' :
                              'bg-purple-500/10 text-purple-400 border-purple-500/20'
                          }`}>
                          {collab.area || "General"}
                        </span>
                      </td>
                      <td className="p-4 text-gray-200 font-medium">{collab.role}</td>
                      <td className="p-4 text-gray-400 capitalize">{collab.project.replace('-', ' ')}</td>
                      <td className="p-4 text-gray-400 max-w-xs truncate" title={collab.message}>{collab.message}</td>
                    </tr>
                  ))}
                  {collaborators.length === 0 && (
                    <tr><td colSpan={6} className="p-6 text-center text-gray-500">No volunteers yet.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <div>
          <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
            <Activity className="text-blue-400" /> Raw Traffic Logs
          </h2>
          <div className="bg-white/5 border border-white/10 rounded-2xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-white/5 border-b border-white/10 text-sm text-gray-400">
                    <th className="p-4 font-medium">Visitor ID (Anon)</th>
                    <th className="p-4 font-medium">Device Info</th>
                    <th className="p-4 font-medium text-center">Visits</th>
                    <th className="p-4 font-medium text-right">Time Spent</th>
                    <th className="p-4 font-medium text-right">Last Seen</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5 text-sm">
                  {visitors.map((visitor: VisitorData) => (
                    <tr key={visitor._id.toString()} className="hover:bg-white/5 transition-colors">
                      <td className="p-4 font-mono text-xs text-gray-500">
                        {visitor.visitorId.split("-")[0]}...{visitor.visitorId.split("-").pop()}
                      </td>
                      <td className="p-4 text-gray-300 max-w-[200px] truncate" title={visitor.userAgent}>
                        {visitor.userAgent.includes("Mac OS") ? "Mac" :
                          visitor.userAgent.includes("Windows") ? "Windows" :
                            visitor.userAgent.includes("iPhone") ? "iPhone" :
                              visitor.userAgent.includes("Android") ? "Android" : "Other"}
                      </td>
                      <td className="p-4 text-center">
                        <span className="inline-flex items-center justify-center px-2 py-1 rounded-full bg-blue-500/10 text-blue-400 border border-blue-500/20 text-xs font-bold">
                          {visitor.visitCount}x
                        </span>
                      </td>
                      <td className="p-4 text-right text-gray-300">
                        {formatTime(visitor.totalTimeSpent)}
                      </td>
                      <td className="p-4 text-right text-gray-400">
                        {new Date(visitor.lastVisit).toLocaleDateString()} {new Date(visitor.lastVisit).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </td>
                    </tr>
                  ))}
                  {visitors.length === 0 && (
                    <tr><td colSpan={5} className="p-6 text-center text-gray-500">No traffic logs yet.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}