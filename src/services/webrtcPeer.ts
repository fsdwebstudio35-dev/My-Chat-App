/**
 * WebRTC P2P Service for Local Network / Wi-Fi messaging between paired devices.
 */
export class WebRTCPeerService {
  private pc: RTCPeerConnection | null = null;
  private dataChannel: RTCDataChannel | null = null;
  private onMessageCallback: ((msg: any) => void) | null = null;
  private onStatusChangeCallback: ((status: string) => void) | null = null;

  constructor() {
    // STUN servers for local / fallback ICE candidate gathering
    this.pc = new RTCPeerConnection({
      iceServers: [
        { urls: 'stun:stun.l.google.com:19302' },
        { urls: 'stun:stun1.l.google.com:19302' }
      ]
    });
  }

  public async createOffer(): Promise<string> {
    if (!this.pc) throw new Error('PeerConnection not initialized');
    
    this.dataChannel = this.pc.createDataChannel('mychat-p2p-channel');
    this.setupDataChannelHandlers();

    const offer = await this.pc.createOffer();
    await this.pc.setLocalDescription(offer);

    // Wait for ICE candidates gathering
    await new Promise<void>((resolve) => {
      if (!this.pc) return resolve();
      if (this.pc.iceGatheringState === 'complete') {
        resolve();
      } else {
        const checkState = () => {
          if (this.pc?.iceGatheringState === 'complete') {
            this.pc.removeEventListener('icegatheringstatechange', checkState);
            resolve();
          }
        };
        this.pc.addEventListener('icegatheringstatechange', checkState);
        // Timeout safeguard
        setTimeout(resolve, 2000);
      }
    });

    return btoa(JSON.stringify(this.pc.localDescription));
  }

  public async answerOffer(offerBase64: string): Promise<string> {
    if (!this.pc) throw new Error('PeerConnection not initialized');

    this.pc.ondatachannel = (event) => {
      this.dataChannel = event.channel;
      this.setupDataChannelHandlers();
    };

    const offerDesc = JSON.parse(atob(offerBase64));
    await this.pc.setRemoteDescription(new RTCSessionDescription(offerDesc));

    const answer = await this.pc.createAnswer();
    await this.pc.setLocalDescription(answer);

    await new Promise<void>((resolve) => {
      if (!this.pc) return resolve();
      if (this.pc.iceGatheringState === 'complete') {
        resolve();
      } else {
        const checkState = () => {
          if (this.pc?.iceGatheringState === 'complete') {
            this.pc.removeEventListener('icegatheringstatechange', checkState);
            resolve();
          }
        };
        this.pc.addEventListener('icegatheringstatechange', checkState);
        setTimeout(resolve, 2000);
      }
    });

    return btoa(JSON.stringify(this.pc.localDescription));
  }

  public async handleAnswer(answerBase64: string): Promise<void> {
    if (!this.pc) throw new Error('PeerConnection not initialized');
    const answerDesc = JSON.parse(atob(answerBase64));
    await this.pc.setRemoteDescription(new RTCSessionDescription(answerDesc));
  }

  public sendMessage(data: any): void {
    if (this.dataChannel && this.dataChannel.readyState === 'open') {
      this.dataChannel.send(JSON.stringify(data));
    } else {
      console.warn('P2P DataChannel not open. Current state:', this.dataChannel?.readyState);
    }
  }

  public onMessage(cb: (msg: any) => void) {
    this.onMessageCallback = cb;
  }

  public onStatusChange(cb: (status: string) => void) {
    this.onStatusChangeCallback = cb;
  }

  private setupDataChannelHandlers() {
    if (!this.dataChannel) return;
    this.dataChannel.onopen = () => {
      if (this.onStatusChangeCallback) this.onStatusChangeCallback('connected');
    };
    this.dataChannel.onclose = () => {
      if (this.onStatusChangeCallback) this.onStatusChangeCallback('disconnected');
    };
    this.dataChannel.onmessage = (event) => {
      try {
        const parsed = JSON.parse(event.data);
        if (this.onMessageCallback) this.onMessageCallback(parsed);
      } catch (e) {
        console.error('Failed to parse P2P message', e);
      }
    };
  }

  public close() {
    if (this.dataChannel) this.dataChannel.close();
    if (this.pc) this.pc.close();
    this.pc = null;
    this.dataChannel = null;
  }
}

export const p2pService = new WebRTCPeerService();
