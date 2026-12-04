# Project architecture rules

- The hospital dashboard keeps its realtime subscription and polls incident data every 10 seconds as a fallback because realtime delivery may fail.