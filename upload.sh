#!/bin/bash

# Build Recipes Book - Copy to 
# cd /Users/schappetj/git/quartz 
# npx quartz build -d ../Recipes/ 

# cd /Users/schappetj/git/revillage-society 
# rm -rf dist/recipes
# cp -r ../quartz/public  dist/recipes

# . ~/.pass_list


npx @11ty/eleventy



#mkdir -p /root/logs

NOW=$(date +"%Y-%m-%d")
DEST_HOST=${backup_host_ip}
LOGFILE=/root/logs/backup.$NOW.log


RSYNC="rsync -ta "
RSH="--rsh=ssh " 
OPTS=" --stats --delete  "


SOURCE="_site/"
DEST=upload:/home/www/www.schappet.com/htdocs
#cp Public.htaccess _site/.htaccess 

#echo `date` "Backing up: $SOURCE" >> $LOGFILE
$RSYNC $RSH $OPTS $SOURCE $DEST #>> $LOGFILE
#echo `date` "Done" >> $LOGFILE
#rsync -ta --rsh=ssh --stats --delete _site/ upload:/home/www/www.schappet.com/htdocs
#rsync -ta --rsh=ssh --stats --delete src/46bc32bcfc9ffa400059f7de571bcf72.html upload:/home/www/ww.schappet.com/htdocs/.
