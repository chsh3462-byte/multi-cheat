// Extension contract only. No microphone access or fake call state.
export type VoiceSignal =
 | {type:'offer'|'answer';room:string;from:string;to:string;sdp:string}
 | {type:'ice';room:string;from:string;to:string;candidate:RTCIceCandidateInit};
export interface VoiceSignalingTransport {
 send(signal:VoiceSignal):Promise<void>;
 subscribe(handler:(signal:VoiceSignal)=>void):()=>void;
 close():void;
}
// A future implementation must supply authenticated signaling and TURN configuration.
// The shipped UI stays disabled until that transport is connected.
