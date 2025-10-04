#!/bin/bash

# Fundamental values
project_prefix="SAM"
app_name="soc_alert_manager"
app_foldername="soc_alert_manager"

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


#################################################################
#################################################################

original_dir=`pwd`
temp_dir="/tmp/${app_name}_temp"
splunk_dir="/opt/splunk/etc/apps/${app_name}"

# Test if project has already been built
if [ -f "${original_dir}/${app_name}.tgz" ]; then
    echo "'${app_name}.tgz' already present. Aborting build."
    exit 0
fi

# Test if file exists:
if ! [ -f "${original_dir}/SOC_Alert_Manager-main.zip" ]; then
    echo "Zipfile doesn't exist. Creating..."
    zip -r SOC_Alert_Manager-main.zip ../SOC_Alert_Manager
fi

# Check if in project folder
if ! [ -d ../SOC_Alert_Manager ]; then
    echo "Not in the correct folder."
    exit 0
fi


# Starting actual build
mkdir -p $temp_dir
cd $temp_dir

if ! [ -f "${temp_dir}/SOC_Alert_Manager-main.zip" ]; then
    echo "Unzipping 'SOC_Alert_Manager-main.zip'..."
    cp $original_dir/SOC_Alert_Manager-main.zip $temp_dir
    unzip SOC_Alert_Manager-main.zip
    mv SOC_Alert_Manager $app_foldername
fi

rm $temp_dir/$app_foldername/build.sh
rm $temp_dir/$app_foldername/issues.txt
rm $temp_dir/$app_foldername/.gitignore
rm -rf $temp_dir/$app_foldername/.git

echo "Replacing variables..."
find $temp_dir/$app_foldername/ -type f | grep -v "/.git/" | while read -r file; do

    sed -i "s/{{project_prefix}}/${project_prefix//\//\\/}/g" $file
    sed -i "s/{{app_name}}/${app_name//\//\\/}/g" $file

    sed -i "s/{{url_documentation_page}}/${url_documentation_page//\//\\/}/g" $file
    
    sed -i "s/{{url_jira_project}}/${url_jira_project//\//\\/}/g" $file
    sed -i "s/{{url_confluence_group}}/${url_confluence_group//\//\\/}/g" $file
    sed -i "s/{{url_drive_page}}/${url_drive_page//\//\\/}/g" $file
    sed -i "s/{{url_nextcloud_page}}/${url_nextcloud_page//\//\\/}/g" $file
    sed -i "s/{{url_gitlab_group}}/${url_gitlab_group//\//\\/}/g" $file
    sed -i "s/{{url_github_group}}/${url_github_group//\//\\/}/g" $file
    sed -i "s/{{url_cyberchef_page}}/${url_cyberchef_page//\//\\/}/g" $file
    sed -i "s/{{url_regex_page}}/${url_regex_page//\//\\/}/g" $file
    sed -i "s/{{url_gpt_page}}/${url_gpt_page//\//\\/}/g" $file
    sed -i "s/{{url_virustotal_page}}/${url_virustotal_page//\//\\/}/g" $file
    sed -i "s/{{url_urlscan_page}}/${url_urlscan_page//\//\\/}/g" $file

    # Remove empty links
    sed -i '/<a href="" /d' $file
done

tar -czf ${app_name}.tgz ./$app_foldername/

# Cleanup
echo "Cleaning up after build..."
cd $original_dir
cp $temp_dir/${app_name}.tgz $original_dir/

rm -rf $temp_dir
rm SOC_Alert_Manager-main.zip