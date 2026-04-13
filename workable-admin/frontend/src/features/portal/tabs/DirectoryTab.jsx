import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { getDirectory } from '../../../api/portal';
import { Search, User, Mail, MapPin, Building2, ExternalLink, X, Phone, Globe, Briefcase, Shield } from 'lucide-react';

const EmployeeDetailModal = ({ person, onClose }) => {
    if (!person) return null;

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            {/* Backdrop */}
            <div 
                className="absolute inset-0 bg-gray-900/40 backdrop-blur-sm transition-opacity"
                onClick={onClose}
            />
            
            {/* Modal Content */}
            <div className="relative bg-white w-full max-w-lg rounded-[2rem] shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-300">
                {/* Header/Banner */}
                <div className="h-32 bg-gradient-to-r from-purple-600 to-indigo-600 relative">
                    <button 
                        onClick={onClose}
                        className="absolute top-4 right-4 p-2 bg-white/20 hover:bg-white/30 rounded-full text-white transition-colors"
                    >
                        <X size={18} />
                    </button>
                </div>

                {/* Profile Pic overlap */}
                <div className="px-8 pb-8">
                    <div className="relative -mt-16 mb-4">
                        <div className="h-32 w-32 rounded-[2rem] bg-white p-1 shadow-xl">
                            <div className="h-full w-full rounded-[1.8rem] bg-purple-100 text-purple-600 flex items-center justify-center font-black text-4xl uppercase border-4 border-white">
                                {person.avatar_url ? (
                                    <img src={person.avatar_url} alt="" className="h-full w-full object-cover rounded-[1.8rem]" />
                                ) : (
                                    <>{person.first_name?.[0]}{person.last_name?.[0]}</>
                                )}
                            </div>
                        </div>
                        {person.is_active && (
                            <div className="absolute bottom-2 left-24 h-6 px-2 bg-green-500 border-4 border-white rounded-full flex items-center justify-center">
                                <span className="text-[10px] font-black text-white uppercase tracking-wider">Active</span>
                            </div>
                        )}
                    </div>

                    {/* Basic Info */}
                    <div className="space-y-1">
                        <h3 className="text-2xl font-black text-gray-900 leading-tight">
                            {person.first_name} {person.last_name}
                        </h3>
                        <div className="flex items-center gap-2 text-purple-600">
                            <Briefcase size={14} className="shrink-0" />
                            <p className="text-sm font-black italic uppercase tracking-wider">
                                {person.job_title || 'Colleague'}
                            </p>
                        </div>
                    </div>

                    {/* Grid Info */}
                    <div className="mt-8 grid grid-cols-2 gap-4">
                        <div className="p-4 bg-gray-50 rounded-2xl border border-gray-100">
                            <div className="flex items-center gap-2 text-gray-400 mb-1">
                                <Building2 size={12} />
                                <span className="text-[10px] font-black uppercase tracking-widest">Department</span>
                            </div>
                            <p className="text-sm font-bold text-gray-800">{person.department || 'N/A'}</p>
                        </div>
                        <div className="p-4 bg-gray-50 rounded-2xl border border-gray-100">
                            <div className="flex items-center gap-2 text-gray-400 mb-1">
                                <MapPin size={12} />
                                <span className="text-[10px] font-black uppercase tracking-widest">Location</span>
                            </div>
                            <p className="text-sm font-bold text-gray-800">{person.location || 'Remote'}</p>
                        </div>
                    </div>

                    {/* Contact Info */}
                    <div className="mt-6 space-y-3">
                        <div className="flex items-center gap-4 p-3 hover:bg-gray-50 rounded-xl transition-colors group">
                            <div className="h-10 w-10 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                                <Mail size={18} />
                            </div>
                            <div>
                                <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-0.5">Email Address</p>
                                <p className="text-sm font-bold text-gray-700">{person.email}</p>
                            </div>
                        </div>

                        <div className="flex items-center gap-4 p-3 hover:bg-gray-50 rounded-xl transition-colors group">
                            <div className="h-10 w-10 rounded-lg bg-orange-50 text-orange-600 flex items-center justify-center shrink-0">
                                <Shield size={18} />
                            </div>
                            <div>
                                <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-0.5">System Role</p>
                                <p className="text-sm font-bold text-gray-700 uppercase tracking-tight italic">
                                    {person.role?.replace(/_/g, ' ')}
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Note */}
                    <p className="mt-8 text-center text-[11px] font-medium text-gray-400 italic">
                        Rule 7: Viewing non-sensitive organizational data.
                    </p>
                </div>
            </div>
        </div>
    );
};

export const DirectoryTab = () => {
    const [search, setSearch] = useState('');
    const [selectedPerson, setSelectedPerson] = useState(null);

    const { data: colleagues, isLoading } = useQuery({
        queryKey: ['portal-directory', search],
        queryFn: () => getDirectory(search),
        placeholderData: (prev) => prev,
    });

    return (
        <div className="space-y-6">
            <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
                <div className="max-w-md relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                    <input
                        type="text"
                        placeholder="Search colleagues by name, email or department..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border-none rounded-xl text-sm focus:ring-2 focus:ring-purple-500 font-medium"
                    />
                </div>
            </div>

            {isLoading && !colleagues ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                    {[...Array(8)].map((_, i) => (
                        <div key={i} className="bg-white p-5 rounded-2xl border border-gray-100 h-48 animate-pulse" />
                    ))}
                </div>
            ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                    {colleagues?.map((person) => (
                        <div 
                            key={person.id} 
                            onClick={() => setSelectedPerson(person)}
                            className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow group relative overflow-hidden cursor-pointer"
                        >
                            <div className="flex items-start gap-4">
                                <div className="h-12 w-12 rounded-xl bg-purple-100 text-purple-600 flex items-center justify-center font-black text-lg shrink-0 uppercase">
                                    {person.first_name?.[0]}{person.last_name?.[0]}
                                </div>
                                <div className="flex-1 min-w-0">
                                    <h4 className="font-bold text-gray-900 truncate">{person.first_name} {person.last_name}</h4>
                                    <p className="text-xs text-purple-500 font-bold uppercase tracking-wider mt-0.5 truncate italic">{person.job_title || 'Colleague'}</p>
                                    
                                    <div className="mt-4 space-y-2">
                                        <div className="flex items-center gap-2 text-gray-500 text-[11px] font-medium">
                                            <Building2 size={12} className="shrink-0" />
                                            <span className="truncate">{person.department || 'N/A'}</span>
                                        </div>
                                        <div className="flex items-center gap-2 text-gray-500 text-[11px] font-medium">
                                            <MapPin size={12} className="shrink-0" />
                                            <span className="truncate">{person.location || 'Remote'}</span>
                                        </div>
                                        <div className="flex items-center gap-2 text-gray-400 text-[11px] font-medium pt-2 border-t border-gray-50">
                                            <Mail size={12} className="shrink-0" />
                                            <span className="truncate">{person.email}</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                            
                            <button className="absolute top-4 right-4 text-gray-300 hover:text-purple-500 transition-colors opacity-0 group-hover:opacity-100">
                                <ExternalLink size={14} />
                            </button>
                        </div>
                    ))}
                </div>
            )}
            
            {colleagues?.length === 0 && (
                <div className="py-20 text-center">
                    <div className="h-16 w-16 bg-gray-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
                        <User size={32} className="text-gray-300" />
                    </div>
                    <p className="text-gray-400 font-medium italic uppercase tracking-wider">No colleagues found matching your search</p>
                </div>
            )}

            {/* Detail Modal */}
            {selectedPerson && (
                <EmployeeDetailModal 
                    person={selectedPerson} 
                    onClose={() => setSelectedPerson(null)} 
                />
            )}
        </div>
    );
};
