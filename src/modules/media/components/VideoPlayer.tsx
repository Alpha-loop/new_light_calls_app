import { useWindowDimensions } from "react-native";

import YoutubePlayer from "react-native-youtube-iframe";

interface Props {
  videoId: string;
}

export default function VideoPlayer({ videoId }: Props) {
  const { width } = useWindowDimensions();

  // A fixed 220pt height only fits a phone's width; on a tablet the
  // player was a short strip. Size it 16:9 to the screen width.
  const height = Math.round((width * 9) / 16);

  return (
    <YoutubePlayer
      width={width}
      height={height}
      play
      videoId={videoId}
    />
  );
}
