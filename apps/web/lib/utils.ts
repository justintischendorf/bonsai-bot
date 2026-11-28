import { createCn } from "cn/config";

// Die iOS-Textstile sind Schriftgrößen. Ohne diese Angabe hielte cn
// "text-footnote" für eine Farbe und würde es neben "text-tint" verwerfen.
export const cn = createCn({
  extend: {
    classGroups: {
      "font-size": [
        {
          text: [
            "large-title",
            "title-1",
            "title-2",
            "title-3",
            "headline",
            "body",
            "callout",
            "subheadline",
            "footnote",
            "caption-1",
            "caption-2",
          ],
        },
      ],
    },
  },
});
