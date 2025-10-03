#!/bin/sh

# Fundamental values
project_prefix="UNIQUE_SOC"
app_name="test_app"

# URL to whereever your Detections are documented. (Triage steps and alike)
# If left blank, functionality will be left out.
url_documentation_page=""

# Navbar Docs URL's. If blank they'll be left out.
url_jira_project=""
url_confluence_group=""
url_drive_page=""
url_nextcloud_page=""
url_gitlab_group=""
url_github_group=""

# Navbar Tool URL's. If blank they'll be left out.
url_cyberchef_page="https://gchq.github.io/CyberChef/"
url_regex_page="https://regex101.com/"
url_gpt_page="https://chatgpt.com/"
url_virustotal_page="https://www.virustotal.com/gui/home/search"
url_urlscan_page="https://urlscan.io/"


# Test if path is correct:
if [ -d "./SOC_ALERT_MANAGER-main.zip" ]; then
    echo "Path is correct"
fi


original_dir=`pwd`
temp_dir="/tmp/${app_name}_temp"

mkdir $temp_dir
cd $temp_dir

pwd


cd $original_dir

rm -d $temp_dir