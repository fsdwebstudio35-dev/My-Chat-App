import React, { useState } from 'react';
import { X, Smartphone, Wifi, QrCode, CheckCircle, Copy, ArrowRight } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { p2pService } from '../services/webrtcPeer';

interface DevicePairingModalProps {
  onClose: () => void;
}

export const DevicePairingModal: React.FC<DevicePairingModalProps> = ({ onClose }) => {
  const [pairingStep, setPairingStep] = useState<'select' | 'host' | 'join'>('select');
  const [offerCode, setOfferCode] = useState('');
  const [answerCode, setAnswerCode] = useState('');
  const [incomingAnswer, setIncomingAnswer] = useState('');
  const [connectionStatus, setConnectionStatus] = useState<'disconnected' | 'connecting' | 'connected'>('disconnected');
  const [copied, setCopied] = useState(false);

  const handleGenerateOffer = async () => {
    setPairingStep('host');
    setConnectionStatus('connecting');
    try {
      const offer = await p2pService.createOffer();
      setOfferCode(offer);
      p2pService.onStatusChange((status) => {
        if (status === 'connected') setConnectionStatus('connected');
      });
    } catch (e) {
      console.error(e);
    }
  };

  const handleConnectPeer = async () => {
    setConnectionStatus('connecting');
    try {
      if (pairingStep === 'host') {
        await p2pService.handleAnswer(incomingAnswer);
        setConnectionStatus('connected');
      } else {
        const answer = await p2pService.answerOffer(offerCode);
        setAnswerCode(answer);
        setConnectionStatus('connected');
      }
    } catch (e) {
      console.error(e);
      setConnectionStatus('disconnected');
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="w-full max-w-lg bg-[#18252D] border border-white/10 rounded-3xl p-6 sm:p-8 text-white relative shadow-2xl">
        <button
          onClick={onClose}
          className="absolute top-6 right-6 text-zinc-400 hover:text-white p-2 rounded-full hover:bg-white/5 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center space-x-3 mb-6">
          <div className="w-12 h-12 rounded-2xl bg-[#25D366]/20 text-[#25D366] flex items-center justify-center">
            <Smartphone className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl font-bold">Local Wi-Fi P2P Device Pairing</h2>
            <p className="text-xs text-zinc-400">Connect two nearby devices directly via WebRTC DataChannels</p>
          </div>
        </div>

        {connectionStatus === 'connected' ? (
          <div className="py-8 text-center space-y-4">
            <div className="w-16 h-16 bg-[#25D366]/20 text-[#25D366] rounded-full flex items-center justify-center mx-auto">
              <CheckCircle className="w-10 h-10" />
            </div>
            <h3 className="text-lg font-bold">P2P Connection Established!</h3>
            <p className="text-sm text-zinc-400">You can now exchange direct local network messages without internet.</p>
            <button
              onClick={onClose}
              className="px-6 py-3 bg-[#25D366] text-[#101B22] font-bold rounded-xl hover:bg-[#20ba5a] transition-all"
            >
              Start Local Chat
            </button>
          </div>
        ) : pairingStep === 'select' ? (
          <div className="space-y-4 py-4">
            <button
              onClick={handleGenerateOffer}
              className="w-full p-4 rounded-2xl bg-[#202C33] hover:bg-[#2a3942] border border-white/5 flex items-center justify-between transition-all group"
            >
              <div className="flex items-center space-x-3 text-left">
                <div className="w-10 h-10 rounded-xl bg-[#25D366]/20 text-[#25D366] flex items-center justify-center">
                  <Wifi className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-semibold text-white group-hover:text-[#25D366] transition-colors">Host Connection (Device A)</h4>
                  <p className="text-xs text-zinc-400">Generate QR & pairing code for another device to scan</p>
                </div>
              </div>
              <ArrowRight className="w-5 h-5 text-zinc-400 group-hover:text-[#25D366]" />
            </button>

            <button
              onClick={() => setPairingStep('join')}
              className="w-full p-4 rounded-2xl bg-[#202C33] hover:bg-[#2a3942] border border-white/5 flex items-center justify-between transition-all group"
            >
              <div className="flex items-center space-x-3 text-left">
                <div className="w-10 h-10 rounded-xl bg-[#53bdeb]/20 text-[#53bdeb] flex items-center justify-center">
                  <QrCode className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-semibold text-white group-hover:text-[#53bdeb] transition-colors">Join Connection (Device B)</h4>
                  <p className="text-xs text-zinc-400">Enter pairing code or scan QR from host device</p>
                </div>
              </div>
              <ArrowRight className="w-5 h-5 text-zinc-400 group-hover:text-[#53bdeb]" />
            </button>
          </div>
        ) : pairingStep === 'host' ? (
          <div className="space-y-4 py-2">
            <p className="text-xs text-zinc-400">Scan this QR code with Device B or copy the pairing payload:</p>
            <div className="bg-white p-4 rounded-2xl flex justify-center w-48 h-48 mx-auto">
              {offerCode ? <QRCodeSVG value={offerCode} size={160} /> : <div className="animate-pulse bg-zinc-200 w-full h-full" />}
            </div>

            <div>
              <label className="block text-xs font-medium text-zinc-400 mb-1">Pairing Offer Code</label>
              <div className="flex space-x-2">
                <input
                  type="text"
                  readOnly
                  value={offerCode}
                  className="w-full bg-[#101B22] border border-white/10 rounded-xl px-3 py-2 text-xs text-zinc-300 font-mono truncate"
                />
                <button
                  onClick={() => copyToClipboard(offerCode)}
                  className="px-4 py-2 bg-[#202C33] hover:bg-[#374248] rounded-xl text-xs flex items-center space-x-1"
                >
                  <Copy className="w-4 h-4" />
                  <span>{copied ? 'Copied' : 'Copy'}</span>
                </button>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-zinc-400 mb-1">Paste Device B Answer Code</label>
              <input
                type="text"
                value={incomingAnswer}
                onChange={(e) => setIncomingAnswer(e.target.value)}
                placeholder="Paste answer payload here..."
                className="w-full bg-[#101B22] border border-white/10 rounded-xl px-3 py-2 text-xs text-white"
              />
            </div>

            <button
              onClick={handleConnectPeer}
              className="w-full py-3 bg-[#25D366] text-[#101B22] font-bold text-sm rounded-xl hover:bg-[#20ba5a] transition-all"
            >
              Complete P2P Connection
            </button>
          </div>
        ) : (
          <div className="space-y-4 py-2">
            <div>
              <label className="block text-xs font-medium text-zinc-400 mb-1">Paste Device A Offer Code</label>
              <textarea
                rows={3}
                value={offerCode}
                onChange={(e) => setOfferCode(e.target.value)}
                placeholder="Paste offer payload from host..."
                className="w-full bg-[#101B22] border border-white/10 rounded-xl px-3 py-2 text-xs text-white font-mono"
              />
            </div>

            {answerCode ? (
              <div>
                <label className="block text-xs font-medium text-zinc-400 mb-1">Your Answer Code (Give back to Device A)</label>
                <div className="flex space-x-2">
                  <input
                    type="text"
                    readOnly
                    value={answerCode}
                    className="w-full bg-[#101B22] border border-white/10 rounded-xl px-3 py-2 text-xs text-zinc-300 font-mono truncate"
                  />
                  <button
                    onClick={() => copyToClipboard(answerCode)}
                    className="px-4 py-2 bg-[#202C33] hover:bg-[#374248] rounded-xl text-xs flex items-center space-x-1"
                  >
                    <Copy className="w-4 h-4" />
                    <span>{copied ? 'Copied' : 'Copy'}</span>
                  </button>
                </div>
              </div>
            ) : (
              <button
                onClick={handleConnectPeer}
                className="w-full py-3 bg-[#25D366] text-[#101B22] font-bold text-sm rounded-xl hover:bg-[#20ba5a] transition-all"
              >
                Generate Answer Code
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
