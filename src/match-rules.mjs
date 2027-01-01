// Shared by the menu builder, ring and party rooms. Time is sent in seconds.
export const stocks=Array.from({length:9},(_,i)=>i+1);
export const durations=Array.from({length:10},(_,i)=>(i+1)*60);

// 1.5 seconds for the matchup, then three 60 Hz beats.
export const openingFrames=270;
