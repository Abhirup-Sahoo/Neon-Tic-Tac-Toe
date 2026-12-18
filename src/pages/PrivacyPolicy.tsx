import React from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Shield, Globe, Database, Lock, Cookie, Users } from 'lucide-react';
import { Button } from '../components/ui/Button';

export const PrivacyPolicy = () => {
  const navigate = useNavigate();

  const sections = [
    {
      icon: <Users className="w-6 h-6 text-blue-400" />,
      title: 'Information We Collect',
      items: [
        'Username',
        'Email Address',
        'Profile Picture',
        'Game Statistics',
        'Friends List',
        'Match History',
        'Device Information',
        'App Preferences',
      ],
    },
    {
      icon: <Database className="w-6 h-6 text-purple-400" />,
      title: 'How We Use Your Data',
      items: [
        'Create your account',
        'Save game progress',
        'Synchronize online matches',
        'Friends system',
        'Leaderboards',
        'Achievements',
        'Customer support',
        'Security improvements',
      ],
    },
    {
      icon: <Lock className="w-6 h-6 text-green-400" />,
      title: 'Data Security',
      content: 'Your information is protected using secure cloud services, encrypted communication, and industry-standard security practices to ensure your data remains safe and private.',
    },
    {
      icon: <Globe className="w-6 h-6 text-amber-400" />,
      title: 'Third-Party Services',
      items: [
        'Firebase Authentication',
        'Cloud Firestore',
        'Firebase Storage',
        'Firebase Cloud Messaging',
      ],
    },
    {
      icon: <Cookie className="w-6 h-6 text-orange-400" />,
      title: 'Cookies & Local Storage',
      content: 'We use local storage and cookies to improve your experience. These are used for:',
      items: [
        'Game settings',
        'Preferences',
        'Login session',
        'Performance improvements',
      ],
    },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="flex flex-col w-full max-w-3xl mx-auto pb-12"
    >
      <div className="sticky top-0 z-10 flex items-center mb-8 bg-[#0a0a0a]/80 backdrop-blur-xl py-4 border-b border-white/10">
        <Button variant="ghost" size="icon" onClick={() => navigate(-1)} className="mr-4">
          <ArrowLeft className="h-6 w-6" />
        </Button>
        <div className="flex items-center space-x-3">
          <motion.div 
            animate={{ rotateY: 360 }} 
            transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
          >
            <Shield className="w-8 h-8 text-blue-500" />
          </motion.div>
          <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-purple-400">
            Privacy Policy
          </h1>
        </div>
      </div>

      <div className="space-y-6">
        {sections.map((section, idx) => (
          <motion.div
            key={section.title}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.1 }}
            className="bg-white/5 border border-white/10 rounded-2xl p-6 backdrop-blur-md shadow-lg"
          >
            <div className="flex items-center space-x-3 mb-4">
              <div className="p-2 bg-white/5 rounded-xl border border-white/10 shadow-inner">
                {section.icon}
              </div>
              <h2 className="text-xl font-bold">{section.title}</h2>
            </div>
            
            {section.content && (
              <p className="text-gray-300 leading-relaxed mb-4">{section.content}</p>
            )}
            
            {section.items && (
              <ul className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-4">
                {section.items.map((item, i) => (
                  <li key={i} className="flex items-center space-x-2 text-gray-300 bg-white/5 px-3 py-2 rounded-lg border border-white/5">
                    <div className="w-1.5 h-1.5 rounded-full bg-blue-400" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            )}
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
};
